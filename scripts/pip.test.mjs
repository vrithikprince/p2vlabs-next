import test from 'node:test'
import assert from 'node:assert/strict'
import {audit,homepage,checkAddress} from '../lib/audit/crawl.mjs'
import {sign,valid,sendReport} from '../lib/audit/delivery.mjs'

const response=(body,status=200,headers={})=>({body,status,bytes:body.length,headers:{'content-type':'text/html',...headers}})
const page=(extra='')=>response('<html lang="en"><head><title>Example</title><meta name="description" content="Demo"></head><body><main><h1>Test</h1>'+extra+'</main></body></html>')
const fixture=async u=>{
  if(u.pathname==='/robots.txt') return response('User-agent: *\nDisallow: /skip\nUser-agent: OAI-SearchBot\nDisallow: /')
  if(u.pathname==='/sitemap.xml') return response('<urlset><url><loc>https://example.com/</loc></url></urlset>')
  if(u.pathname==='/') return page('<a href="/about">About</a><a href="/skip">Skip</a><a href="/private?key=123">Private</a><a href="https://other.com">Offsite</a><h2>What do we do?</h2><p>We make films and design websites.</p><script type="application/ld+json">{"@graph":[{"@type":"Organization"}]}</script>')
  assert.equal(u.pathname,'/about')
  return page('<script type="application/ld+json">{</script><img src="a.png"><meta name="robots" content="noindex">')
}
test('validates public destinations before connection',()=>{
  for(const input of ['localhost','127.0.0.1','[::1]','http://example.com:81','test@example.org','file:///etc/hosts','0x7f000001'])
    assert.throws(()=>homepage(input))
  for(const ip of ['10.0.0.1','127.0.0.1','169.254.169.254','168.63.129.16','192.168.0.1','::1','224.0.0.1','100.64.0.1'])
    assert.throws(()=>checkAddress(ip))
  checkAddress('93.184.216.34')
  assert.equal(homepage('http://example.com/blog?token=123').href,'https://example.com/')
})
test('blocks external redirects and crawler exclusions',async()=>{
  await assert.rejects(audit('example.com',async u=>u.pathname==='/robots.txt'?response('',404):response('',301,{location:'https://other.com'})),/outside/)
  await assert.rejects(audit('example.com',async()=>response('User-agent: *\nDisallow: /')),/skip/)
})
test('samples only allowed pages and identifies actionable findings',async()=>{
  const r=await audit('example.com',fixture)
  assert.equal(r.pages.length,2)
  assert.equal(r.questions.length,4)
  assert.deepEqual(r.questions[0].paths,[])
  assert.equal(r.sitemap,'Found')
  assert.equal(r.skipped.length,1)
  assert.match(r.skipped[0],/skip/)
  const passed=(i,label)=>r.pages[i].checks.find(c=>c.label===label).ok
  assert.equal(passed(0,'Question and answer pairs'),true)
  assert.equal(passed(0,'OAI-SearchBot access'),false)
  assert.equal(passed(0,'Structured data'),true)
  for(const label of ['Unique title','Index directives','Image alternatives','Structured data']) assert.equal(passed(1,label),false)
  assert.equal(r.actions[0].label,'Index directives')
})
test('limits site sample to ten pages',async()=>{
  const r=await audit('example.com',async u=>u.pathname.endsWith('txt')?response('',404):page(Array.from({length:12},(_,i)=>'<a href="/'+i+'">Link</a>').join('')))
  assert.equal(r.pages.length,10)
})
test('rejects forged or expired reports and checks Zoho payload without sending',async()=>{
  const report=await audit('example.com',fixture)
  const key='test-only'
  const sig=sign(report,key)
  assert.ok(valid(report,sig,key))
  assert.ok(!valid({...report,actions:[]},sig,key))
  const old={...report,date:'2001-01-01'}
  assert.ok(!valid(old,sign(old,key),key))
  await sendReport('reader@example.org',report,'test','in',async(url,opts)=>{
    assert.equal(url,'https://cpaas.zoho.in/v1.1/email')
    const msg=JSON.parse(opts.body)
    assert.equal(msg.from.address,'hello@p2vlabs.in')
    assert.equal(msg.to[0].email_address.address,'reader@example.org')
    assert.match(msg.textbody,/Index directives/)
    assert.ok(!msg.textbody.includes('token='))
    return {ok:true}
  })
})

test('samples commercial pages and flags buyer questions separately from scores', async()=>{
  const r=await audit('example.com',async u=>{
    if (u.pathname.endsWith('txt')) return response('',404)
    if (u.pathname==='/pricing') return page('<p>Packages delivered within 10 days.</p>')
    if (u.pathname==='/') return page(['a','b','c','d','pricing'].map(s=>'<a href="/'+s+'">Read</a>').join(''))
    return page('')
  })
  assert.deepEqual(r.questions[0].paths,['/pricing'])
  assert.deepEqual(r.questions[2].paths,['/pricing'])
  assert.equal(r.questions[1].paths.length,0)
})

import {batch} from '../lib/audit/crawl.mjs'
import {post} from '../lib/audit/client.mjs'
test('recovers a dropped mobile request with the same checkpoint',async()=>{
  const attempts=[]
  const result=await post({action:'continue',ticket:'saved'},null,async (_,opts)=>{
    attempts.push(opts.body)
    if(attempts.length===1) throw TypeError('Load failed')
    return Response.json({report:{score:91}})
  })
  assert.equal(result.report.score,91)
  assert.equal(attempts.length,2)
  assert.equal(attempts[0],attempts[1])
})
test('never retries delivery or rejected scans',async()=>{
  let calls=0
  await assert.rejects(post({action:'send'},null,async()=>{calls++;throw TypeError('Load failed')}),/inbox/)
  await assert.rejects(post({action:'scan'},null,async()=>{calls++;return Response.json({error:'Invalid site'},{status:400})}),/Invalid site/)
  assert.equal(calls,2)
})
test('early progress requires a signing key, unsigned instant scans retain full coverage',async()=>{
  const get=async u=>u.pathname.endsWith('txt')?response('',404):page(Array.from({length:12},(_,i)=>'<a href="/'+i+'">Link</a>').join(''))
  assert.equal((await batch('example.com',null,false,get,true)).state.pages.length,4)
  assert.equal((await batch('example.com',null,false,get,false)).report.pages.length,10)
})
import {checkpoint,restore} from '../lib/audit/delivery.mjs'

test('deep audits resume to 100 distinct pages with bounded signed state',async()=>{
  const get=async u=>{
    if(u.pathname.endsWith('txt'))return response('',404)
    if(u.pathname.endsWith('xml'))return response('<urlset>'+Array.from({length:120},(_,i)=>'<url><loc>https://example.com/article/'+i+'</loc></url>').join('')+'</urlset>')
    return page('<p>'+'identical content '.repeat(35)+'</p>')
  }
  let step=await batch('example.com',null,true,get)
  let batches=1
  while(step.state) {
    const ticket=checkpoint(step.state,'test')
    assert.equal(restore({...ticket,payload:ticket.payload+'b'},'test'),null)
    assert.equal(restore(ticket,'wrong'),null)
    assert.equal(restore(checkpoint({...step.state,started:0},'test'),'test'),null)
    step=await batch(null,restore(ticket,'test'),true,get)
    assert.ok(++batches<=12)
  }
  const {report}=step
  assert.equal(report.pages.length,100)
  assert.equal(new Set(report.pages.map(p=>p.url)).size,100)
  assert.ok(report.plan.find(p=>p.label==='Distinct page copy'))
  assert.equal(report.groups.length,6)
  assert.equal(report.groups.reduce((a,g)=>a+g.total,0),report.pages.flatMap(p=>p.checks).length)
  assert.ok(report.score>=0&&report.score<=100)
  assert.ok(Buffer.byteLength(JSON.stringify(report))<1800000)
})
test('discovers nested links and sitemaps, distinguishes failures from broken links',async()=>{
  const r=await audit('example.com',async u=>{
    assert.equal(u.hostname,'example.com')
    switch(u.pathname) {
      case '/robots.txt':return response('User-agent: *\nDisallow: /skip')
      case '/sitemap.xml':return response('<sitemapindex><sitemap><loc>https://example.com/map.xml</loc></sitemap></sitemapindex>')
      case '/map.xml':return response('<urlset><url><loc>https://example.com/from-map</loc></url><url><loc>https://outside.example/</loc></url></urlset>')
      case '/':return page('<a href="/about">About</a><a href="/skip">Skip</a>')
      case '/about':return page('<a href="/lost">Missing</a><a href="/secret">Error</a>')
      case '/from-map':return page('From sitemap')
      case '/lost':return response('',410)
      case '/secret':return response('',403)
      default:throw Error('Unexpected destination')
    }
  })
  assert.equal(r.pages.length,3)
  assert.deepEqual(r.broken,[{path:'/lost',source:1,status:410}])
  assert.equal(r.skipped.length,2)
  assert.ok(r.plan.find(p=>p.label==='Broken internal links'))
})
