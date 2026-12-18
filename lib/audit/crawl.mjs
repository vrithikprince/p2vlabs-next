import https from 'node:https'
import { resolve4 } from 'node:dns/promises'
import ipaddr from 'ipaddr.js'
import robotsParser from 'robots-parser'
import { load } from 'cheerio/slim'
import { inspect, summarize } from './inspect.mjs'

export class AuditError extends Error {}
const agent = 'P2VLabBot'
const badSite = 'Enter a public domain like example.com. Only HTTPS sites are supported.'
export function homepage(input) {
  if (typeof input !== 'string' || input.length > 500) throw new AuditError(badSite)
  let u
  try { u = new URL('https://' + input.trim().replace(/^https?:\/\//i, '')) }
  catch { throw new AuditError(badSite) }
  if (u.port || u.username || u.password || u.hostname.length > 253 ||
    !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/.test(u.hostname))
    throw new AuditError(badSite)
  return new URL(u.origin)
}

export function checkAddress(address) {
  if (!ipaddr.IPv4.isValid(address) || ipaddr.parse(address).range() !== 'unicast' ||
      address === '168.63.129.16') throw new AuditError(badSite)
}

// Pin the validated IPv4 address to the actual TLS connection. Never reuse
// pooled sockets, forward cookies, or follow Location headers automatically.
async function request(url, signal) {
  const addresses = await resolve4(url.hostname + '.')
  if (!addresses.length) throw new AuditError(badSite)
  addresses.forEach(checkAddress)
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      signal, agent:false, family:4, autoSelectFamily:false,
      lookup: (_, opts, done) => done(null, addresses[0], 4),
      headers:{'User-Agent': agent + '/1.0 (+https://p2vlabs.in/contact)', 'Accept-Encoding':'identity'}
    }, res => {
      const status = res.statusCode
      const headers = res.headers
      res.on('error', reject)
      if (status !== 200 || (headers['content-encoding'] && headers['content-encoding'] !== 'identity')) {
        resolve({status, headers, body:''})
        res.destroy()
        return
      }
      const chunks = []
      let bytes = 0
      res.on('data', chunk => {
        bytes += chunk.length
        if (bytes > 1500000) {
          reject(new AuditError('A page exceeds the 1.5 MB HTML limit.'))
          res.destroy()
        } else chunks.push(chunk)
      })
      res.on('end', () => resolve({status, headers, body:Buffer.concat(chunks).toString(), bytes}))
    })
    req.on('error', reject)
  })
}

export async function batch(input, previous=null, deep=false, get=request, canResume=true) {
  const state = previous || {
    root:homepage(input).href,limit:deep?100:10,pages:[],pending:[],seen:[],
    skipped:[],broken:[],sitemap:'Unknown',started:Date.now(),requests:0
  }
  const {pages,skipped,broken,pending,seen,limit}=state
  let root = new URL(state.root)
  const base = root.hostname.replace(/^www\./,'')
  const signal = AbortSignal.timeout(22500)
  const until = Date.now()+(canResume?8000:16500)
  const budget = limit===100 ? 165 : 23
  const local = u => u.protocol === 'https:' && !u.username && !u.password && !u.port &&
    [base,'www.'+base].includes(u.hostname) && !u.search && u.href.length <= 500
  async function read(url) {
    if (!local(url) || ++state.requests > budget || signal.aborted) throw new AuditError('The crawl reached its limit.')
    const timeout = AbortSignal.any([signal, AbortSignal.timeout(5000)])
    return new Promise((resolve,reject) => {
      timeout.addEventListener('abort', () => reject(new AuditError('The site took too long to respond.')), {once:true})
      get(url, timeout).then(resolve,reject)
    })
  }
  const rules = new Map()
  async function policy(u) {
    if (!rules.has(u.origin)) {
      const link = new URL('/robots.txt',u)
      const r = await read(link)
      if (![200,404,410].includes(r.status)) {
        if ([301,302,307,308].includes(r.status) && r.headers.location) {
          const target = new URL(r.headers.location,link)
          if (local(target) && target.pathname === '/robots.txt' && target.origin !== link.origin && !rules.size) {
            rules.set(link.origin,null)
            const other = await policy(target)
            const shared = robotsParser(link.href,other.rawRules)
            rules.set(link.origin,shared)
            return shared
          }
        }
        throw new AuditError('Could not confirm crawler permissions in robots.txt. Try the canonical domain.')
      }
      const body = /^\s*</.test(r.body) ? '' : r.body
      if (r.status===200 && !r.body && r.headers['content-encoding']) throw new AuditError('Could not read robots.txt.')
      const parsed = robotsParser(link.href,body)
      parsed.rawRules = body
      rules.set(u.origin, parsed)
    }
    return rules.get(u.origin)
  }
  async function page(url, primary=false) {
    for(let i=0;i<4;i++) {
      if (!local(url) || (!primary && url.origin !== root.origin))
        throw new AuditError('The site redirects outside this domain. Enter the final domain.')
      const robots = await policy(url)
      if (!robots || robots.isAllowed(url.href,agent) === false)
        throw new AuditError('This site asks our crawler to skip this page.')
      const response = await read(url)
      if ([301,302,303,307,308].includes(response.status) && response.headers.location) {
        url = new URL(response.headers.location,url)
        url.hash=''
        continue
      }
      if (response.status !== 200) {
        const error = new AuditError('HTTP '+response.status+' from the site.')
        error.status=response.status
        throw error
      }
      if (!/^text\/html|^application\/xhtml\+xml/i.test(response.headers['content-type']) || !response.body)
        throw new AuditError('No readable HTML returned.')
      return inspect(url,response,robots)
    }
    throw new AuditError('Too many redirects.')
  }
  function enqueue(value,source) {
    if (pending.length>=240 || !URL.canParse(value)) return
    const u=new URL(value)
    u.hash=''
    if (!local(u) || u.origin!==root.origin || seen.includes(u.href) ||
        /(?:logout|signout|delete|unsubscribe|checkout|admin|login|cart|api\/|account|private)/i.test(u.pathname)) return
    seen.push(u.href)
    pending.push({href:u.href,source})
  }
  function add(data) {
    const {links,...result}=data
    const source=pages.length
    pages.push(result)
    if (!seen.includes(data.url)) seen.push(data.url)
    const preferred=[/services?|products?|solutions?/,/pricing|packages?|plans?/,/case-stud|portfolio|work|reviews?/,/faq|about|contact/]
    const chosen=preferred.map(re=>links.find(s=>re.test(new URL(s).pathname.toLowerCase())))
    for(const href of [...chosen,...links]) {
      if(pending.length>=240) break
      if(href) enqueue(href,source)
    }
  }
  if(!previous) {
    const first=await page(root,true)
    root=new URL(first.url)
    state.root=root.href
    add(first)
  }
  const robots=await policy(root)
  const delay=robots.getCrawlDelay(agent)
  if (delay>0) {
    pending.length=0
    skipped.push('Additional pages skipped to respect crawl delay.')
  } else if (!previous) {
    const listed=robots.getSitemaps().filter(s=>URL.canParse(s)).map(s=>new URL(s)).find(u=>local(u)&&u.origin===root.origin)
    const maps=[listed || new URL('/sitemap.xml',root)]
    for (let i=0;i<maps.length && i<3 && Date.now()<until;i++) {
      const path=maps[i]
      if (robots.isAllowed(path.href,agent)===false) continue
      try {
        const r=await read(path)
        if (i===0 && r.status===404) state.sitemap='Missing'
        if (r.status!==200 || !r.body) continue
        const xml=load(r.body,{xml:true})
        const entries=xml('urlset > url > loc, sitemapindex > sitemap > loc')
        if(entries.length) state.sitemap='Found'
        for(const entry of entries.slice(0,1000).toArray()) {
          const value=xml(entry).text().trim()
          if (!URL.canParse(value)) continue
          const u=new URL(value)
          if(!local(u)||u.origin!==root.origin) continue
          if(entry.parent.name==='sitemap') {
            if(maps.length<3 && !maps.some(m=>m.href===u.href)) maps.push(u)
          } else enqueue(u.href,null)
        }
      } catch { skipped.push('Could not read '+path.pathname) }
    }
  }
  let attempts=0
  const batchSize=canResume && !previous ? 3 : 10
  while(pending.length && pages.length<limit && state.requests<budget && Date.now()<until && attempts++<batchSize) {
    const {href,source}=pending.shift()
    const path=new URL(href).pathname
    try {
      const data=await page(new URL(href))
      if(!pages.some(p=>p.url===data.url)) add(data)
      else skipped.push(path+' redirects to a page already sampled.')
    } catch(e) {
      if ([404,410].includes(e.status)) broken.push({path,source,status:e.status})
      else skipped.push(path+' · '+(e instanceof AuditError?e.message:'Unavailable'))
      if (e.status===429 || e.status===503) {
        skipped.push('Stopped because the server requested a break.')
        pending.length=0
      }
    }
  }
  if(pending.length && pages.length<limit && state.requests<budget && state.requests>0) return {state}
  if(pending.length && pages.length<limit) skipped.push('Request budget reached.')
  return {report:finish(state)}
}

export function finish({pages,sitemap,skipped,broken,limit}) {
  for (const entry of broken) {
    if(entry.source===null) continue
    const p=pages[entry.source]
    if(!p.checks.some(c=>c.label==='Broken internal links')) {
      const count=broken.filter(b=>b.source===entry.source).length
      p.checks.push({group:'SEO',label:'Broken internal links',priority:1,ok:false,
        evidence:count+' linked destinations returned 404 or 410',fix:'Update or remove the broken links listed in this report.'})
    }
  }
  return {...summarize(pages,sitemap,skipped),limit,broken}
}

export async function audit(input,get=request,deep=false) {
  let step=await batch(input,null,deep,get)
  while(step.state) step=await batch(null,step.state,deep,get)
  return step.report
}
