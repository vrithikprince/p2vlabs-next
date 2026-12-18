import {createHash} from 'node:crypto'
import { load } from 'cheerio/slim'

const clean = s => (s || '').replace(/\s+/g,' ').trim()
const buyerTopics = [
  ['What will it cost?', /\b(pricing|prices?|costs?|fees?|packages?|rate card|quote|estimate)\b|[₹$€£]\s*\d/i,
    'Explain what changes the price. If rates vary, show a sample scope and how to get a quote.'],
  ['Has this worked for someone like me?', /\b(case stud(?:y|ies)|testimonials?|client stories|customer stories|reviews?|portfolio|our work)\b/i,
    'Add a customer example with a starting point, the work done, and a measurable outcome.'],
  ['How long will it take?', /\b(turnaround|timelines?|delivery time|business days?|working days?|within \d+|\d+ (?:days|weeks|months))\b/i,
    'Set expectations for the first response, delivery and what can affect timing.'],
  ['How do I get started?', /\b(get started|book|contact|enquire|buy now|add to cart|schedule|sign up|request a demo|let.s talk)\b/i,
    'Give visitors a specific action and tell them what happens after they take it.']
]
const words = s => clean(s).split(/\s+/).filter(Boolean).length
const absolute = (value,base) => {
  try { return value ? new URL(value,base) : null } catch { return null }
}

export function inspect(url,{headers,body,bytes},robots) {
  const $ = load(body)
  const schema = new Set()
  let malformed = 0
  $('script[type="application/ld+json"]').each((_,el)=>{
    try {
      const items = [JSON.parse($(el).html())]
      for (let i=0;i<items.length && i<500;i++) {
        const item = items[i]
        if (!item || typeof item !== 'object') continue
        for (const t of [].concat(item['@type'] || [])) {
          if (typeof t === 'string') schema.add(t.slice(0,50))
        }
        for (const child of Object.values(item)) {
          if (child && typeof child === 'object' && items.length<500) items.push(child)
        }
      }
    } catch { malformed++ }
  })
  const blocking=$('head script[src]:not([async]):not([defer]):not([type=module])').length
  $('script,style,noscript,template,[hidden],svg').remove()
  const base = absolute($('base[href]').attr('href'),url) || url
  const meta = name => clean($('meta[name="'+name+'" i]').attr('content'))
  const title = clean($('title').first().text())
  const description = meta('description')
  const directives = [meta('robots'),meta('googlebot'),headers['x-robots-tag']].join(', ')
  const canonical = absolute($('link[rel~="canonical" i]').attr('href'),base)
  const links = new Set()
  let contact = false, generic = 0, sources = 0
  $('a[href]').each((_,el)=>{
    const a = $(el)
    const label = clean(a.text() || a.attr('aria-label'))
    const u = absolute(a.attr('href'),base)
    if (!u) return
    if (/^(tel:|mailto:)/.test(u.protocol) || /\b(contact|book|enquire|demo|quote|get started|let.s talk|buy|sign up)\b/i.test(label)) contact=true
    if (/^(here|click here|read more|learn more)$/i.test(label)) generic++
    if (u.origin!==url.origin) {
      if (u.protocol==='https:') sources++
      return
    }
    u.hash=''
    if (!u.search && !u.username && !u.password && u.href.length<=500 &&
      !/\.[a-z0-9]{2,6}$/i.test(u.pathname.replace(/\.html?$/i,'')) &&
      !/(?:logout|signout|delete|unsubscribe|checkout|admin|login|cart|api\/|account|private)/i.test(u.pathname) &&
      !/nofollow/i.test(a.attr('rel')||'')) links.add(u.href)
  })
  const content = $('main,article').first().length ? $('main,article').first() : $('body').length ? $('body') : $.root()
  const headings = content.find('h1,h2,h3,h4,h5,h6')
  let questions = 0, answers = 0, jumps = 0, previous = 0
  headings.each((_,el)=>{
    const level=Number(el.name[1])
    if(previous && level>previous+1) jumps++
    previous=level
  })
  content.find('h1,h2,h3,h4,summary,dt').each((_,el)=>{
    if (!/[?？]$/.test(clean($(el).text()))) return
    questions++
    const next = $(el).next()
    if(next.is('p,ul,ol,dd,div') && words(next.text())>=5 && words(next.text())<=85) answers++
  })
  const images = $('img')
  const missing = images.not('[alt]').length
  const size = images.not('[width][height]').length
  const crawl = name => robots.isAllowed(url.href,name) !== false
  const checks=[]
  function check(group,label,ok,evidence,fix,priority=2) {
    checks.push({group,label,ok,evidence,fix:ok?'':fix,priority})
  }
  const seo = (...args)=>check('SEO',...args)
  const aeo = (...args)=>check('AEO',...args)
  const ux = (...args)=>check('Experience',...args)
  seo('Googlebot access',crawl('Googlebot'),crawl('Googlebot')?'Allowed by robots rules':'Disallowed by robots rules','Review robots.txt if this page should appear in search.',0)
  seo('Index directives',!/\b(noindex|none)\b/i.test(directives),clean(directives.replace(/^[, ]+|[, ]+$/g,'')).slice(0,100)||'No explicit restriction detected','Remove unintended noindex from HTML or X-Robots-Tag on public pages.',0)
  seo('Page title',!!title && $('title').length===1,$('title').length+' title tags · '+title.length+' characters','Use one descriptive title with the page topic and brand.',1)
  seo('Search description',!!description,description.length+' characters','Write a distinct summary that answers the searcher’s main question.')
  seo('Main heading',$('h1').length===1 && !!clean($('h1').text()),$('h1').length+' H1 tags','Give the page one clear main heading describing its purpose.')
  seo('Canonical target',canonical?.href===url.href,!canonical?'Missing or invalid':canonical.href===url.href?'Self-referencing':'Points elsewhere','Confirm the preferred URL. Use a self-canonical on unique pages.')
  seo('Internal navigation',links.size>=2,links.size+' eligible same-site destinations','Link to related services and supporting articles with normal HTML anchors.')
  seo('Link labels',generic===0,generic+' generic links in English','Replace “Read more” with the destination topic.',3)
  const text=clean(content.find('h1,h2,h3,h4,p,a,button,li,summary,dt,dd').slice(0,800).map((_,el)=>$(el).text().slice(0,600)).get().join(' '))
  const topics=buyerTopics.map(([,pattern])=>pattern.test(text))
  const copy=clean(content.text()).toLowerCase()
  const count=words(copy)
  const digest=count>=50?createHash('sha256').update(copy).digest('hex'):null
  aeo('Readable page copy',count>=50,count+' whitespace-separated words in source','Check the rendered page. Put the essential answer in server-rendered text, especially on JavaScript sites.')
  aeo('Snippet permissions',!/\b(nosnippet|(?:max-snippet:\s*0))\b/i.test(directives),'Checked HTML and HTTP directives','Review snippet restrictions before allowing extracts from this page.',1)
  for (const bot of ['OAI-SearchBot','PerplexityBot'])
    aeo(bot+' access',crawl(bot),crawl(bot)?'Allowed by robots rules':'Disallowed by robots rules','If intentional, keep this rule. Otherwise review the crawler’s robots.txt group.',3)
  aeo('Structured data',schema.size>0 && !malformed,schema.size+' JSON-LD types · '+malformed+' invalid blocks',malformed?'Fix invalid JSON and validate the markup.':'Where relevant, describe the visible business, service or article in JSON-LD.')
  aeo('Question and answer pairs',answers>0,answers+' concise replies under '+questions+' question headings','For common buyer questions, try a question heading and a direct answer before the details.',3)
  aeo('Scannable sections',content.find('h2,h3').length>0 && !jumps,content.find('h2,h3').length+' subheadings · '+jumps+' skipped levels','Break complex topics into descriptive sections in a logical order.',3)
  if (schema.has('Article') || schema.has('BlogPosting') || $('article').length)
    aeo('Attribution',$('a[rel~=author],[itemprop=author],meta[name=author]').length>0 || sources>0,sources+' outbound HTTPS links','Identify the author and cite original sources for factual claims.',3)
  ux('Mobile viewport',/width\s*=\s*device-width/i.test(meta('viewport')),meta('viewport').slice(0,75)||'Missing','Set width=device-width, initial-scale=1 and test mobile layout.',1)
  ux('Document language',!!clean($('html').attr('lang')),clean($('html').attr('lang')).slice(0,20)||'Missing','Set the primary language on the HTML element.')
  if(images.length) {
    ux('Image alternatives',!missing,missing+' of '+images.length+' images lack an alt attribute','Describe informative images and use empty alt text for decorative images.')
    ux('Image dimensions',!size,size+' images lack explicit dimensions','Reserve image space using width and height or a CSS aspect ratio to reduce layout shifts.',3)
  }
  ux('Social preview',!!$('meta[property="og:image"][content]').attr('content') && !!$('meta[property="og:title"][content]').attr('content'),'Checked og:title and og:image','Add a share title and an absolute image URL for link previews.',3)
  ux('Contact or purchase path',contact,contact?'Contact or action link found':'No common English action link detected','Make the next step clear with a labelled contact, demo or purchase link.',3)
  ux('HTML weight',bytes<300000,Math.ceil(bytes/1000)+' KB uncompressed HTML','Review large inline scripts, duplicated data and embedded images. Measure real speed separately.',3)
  check('Performance','Parser-blocking scripts',blocking===0,blocking+' synchronous scripts in head','Review the dependency order and defer nonessential scripts.',2)
  check('GEO','Entity context',[...schema].some(t=>['Organization','LocalBusiness','Person','Product','Service','Article','WebSite','BlogPosting'].includes(t)),
    schema.size+' structured types detected','Describe the page’s primary entity and link it to its publisher where applicable.',3)
  check('Conversion','Buyer information',topics.slice(0,3).some(Boolean),topics.slice(0,3).filter(Boolean).length+' of 3 commercial topics matched',
    'On commercial pages, link to pricing guidance, delivery expectations or a relevant customer example.',3)
  return {url:url.href,title:title.slice(0,250),description:description.slice(0,500),digest,types:[...schema].slice(0,8),checks,links:[...links],topics}
}

export function summarize(pages,sitemap,skipped) {
  if(sitemap!=='Unknown') pages[0].checks.push({group:'SEO',label:'XML sitemap',ok:sitemap==='Found',evidence:sitemap,fix:sitemap==='Found'?'':'Publish an XML sitemap and reference it in robots.txt.',priority:2})
  for (const p of pages) {
    if(p.digest && pages.length>1) {
      const duplicates=pages.filter(q=>q.digest===p.digest && q.url!==p.url)
      p.checks.push({group:'Content',label:'Distinct page copy',ok:!duplicates.length,priority:2,
        evidence:duplicates.length?'Same text as '+new URL(duplicates[0].url).pathname:'No identical copy in this sample',
        fix:duplicates.length?'Consolidate duplicate pages or rewrite each for a distinct visitor need.':''})
    }
    for (const field of ['title','description']) {
      if (!p[field]) continue
      const matches = pages.filter(q=>q[field].toLowerCase()===p[field].toLowerCase())
      if (pages.length>1) p.checks.push({group:'SEO',label:'Unique '+field,ok:matches.length===1,evidence:matches.length+' sampled pages with this '+field,fix:matches.length===1?'':'Differentiate each page by its specific topic and audience.',priority:2})
    }
  }
  const results = pages.map(({url,title,description,types,checks})=>({url,title:title.slice(0,140),description:description.slice(0,250),types,checks}))
  const all = results.flatMap(p=>p.checks)
  const categories={
    'OAI-SearchBot access':'GEO','PerplexityBot access':'GEO','Attribution':'GEO',
    'HTML weight':'Performance','Image dimensions':'Performance',
    'Readable page copy':'Content','Scannable sections':'Content','Image alternatives':'Content',
    'Document language':'Content','Contact or purchase path':'Conversion','Social preview':'Conversion',
    'Mobile viewport':'SEO'
  }
  for(const c of all) c.group=categories[c.label]||c.group
  const groups = ['SEO','AEO','GEO','Performance','Content','Conversion'].map(name=>{
    const list = all.filter(c=>c.group===name)
    const passed=list.filter(c=>c.ok).length
    return {name,passed,total:list.length,score:list.length?Math.round(100*passed/list.length):null}
  })
  const issues = new Map()
  for (const c of all.filter(c=>!c.ok).sort((a,b)=>a.priority-b.priority)) {
    if (!issues.has(c.label)) issues.set(c.label,{label:c.label,fix:c.fix,count:0,priority:c.priority})
    issues.get(c.label).count++
  }
  const questions=buyerTopics.map(([question,,tip],i)=>({
    question,tip,paths:pages.filter(p=>p.topics[i]).map(p=>new URL(p.url).pathname)
  }))
  const scores=groups.filter(g=>g.score!==null)
  const score=Math.round(scores.reduce((sum,g)=>sum+g.score,0)/scores.length)
  const plan=[...issues.values()].sort((a,b)=>a.priority-b.priority||b.count-a.count).map(issue=>({
    ...issue,period:issue.priority<=1?'Days 1–7':issue.priority===2?'Days 8–20':'Days 21–30'
  }))
  return {pages:results,groups,score,sitemap,skipped,questions,plan,actions:plan.slice(0,3),date:new Date().toISOString()}
}