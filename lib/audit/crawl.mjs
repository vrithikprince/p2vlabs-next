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

export async function audit(input, get=request) {
  let root = homepage(input)
  const base = root.hostname.replace(/^www\./,'')
  const signal = AbortSignal.timeout(22500)
  let budget = 14
  const local = u => u.protocol === 'https:' && !u.username && !u.password && !u.port &&
    [base,'www.'+base].includes(u.hostname) && !u.search && u.href.length <= 500
  async function read(url) {
    if (!local(url) || --budget < 0 || signal.aborted) throw new AuditError('The crawl reached its limit.')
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
      if (response.status !== 200) throw new AuditError('HTTP '+response.status+' from the site.')
      if (!/^text\/html|^application\/xhtml\+xml/i.test(response.headers['content-type']) || !response.body)
        throw new AuditError('No readable HTML returned.')
      return inspect(url,response,robots)
    }
    throw new AuditError('Too many redirects.')
  }
  const first = await page(root,true)
  root = new URL(first.url)
  const robots = await policy(root)
  const skipped = []
  const pages = [first]
  let sitemap = 'Unknown'
  const delay = robots.getCrawlDelay(agent)
  if (!delay) try {
    const listed = robots.getSitemaps().map(s=>URL.canParse(s) && new URL(s)).find(u=>u && local(u) && u.origin===root.origin)
    const path = listed || new URL('/sitemap.xml',root)
    if (robots.isAllowed(path.href,agent) !== false) {
      const r = await read(path)
      const xml = load(r.body,{xml:true})
      sitemap = xml('urlset > url > loc, sitemapindex > sitemap > loc').length ? 'Found' :
        r.status === 404 ? 'Missing' : 'Unknown'
    }
  } catch { /* Optional discovery signal */ }
  // Sample different buyer intents before filling remaining slots in link order.
  const candidates = first.links.filter(s=>s!==root.href)
  const preferred = [/services?|products?|solutions?/,/pricing|packages?|plans?/,/case-stud|portfolio|work|reviews?/,/faq|about|contact/]
  const chosen = preferred.map(pattern=>candidates.find(s=>pattern.test(new URL(s).pathname.toLowerCase())))
  const links = [...new Set([...chosen.filter(Boolean),...candidates])].slice(0,4)
  if (delay > 0) skipped.push('Additional pages skipped to respect crawl delay.')
  else for (const link of links) {
    try {
      const data = await page(new URL(link))
      if (!pages.some(p=>p.url===data.url)) pages.push(data)
      else skipped.push(new URL(link).pathname+' redirects to a page already sampled.')
    } catch (e) {
      skipped.push(new URL(link).pathname+' · '+(e instanceof AuditError ? e.message : 'Unavailable'))
    }
  }
  return summarize(pages,sitemap,skipped)
}
