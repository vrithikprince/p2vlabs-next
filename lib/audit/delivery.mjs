import {deflateRawSync,inflateRawSync} from 'node:zlib'
import {createHmac,timingSafeEqual} from 'node:crypto'

export function checkpoint(state,secret) {
  const payload=deflateRawSync(JSON.stringify(state)).toString('base64url')
  return {payload,mac:sign({checkpoint:payload},secret)}
}
export function restore(ticket,secret) {
  if(typeof ticket?.payload!=='string' || !secret || typeof ticket.mac!=='string' ||
    !/^[a-f0-9]{64}$/.test(ticket.mac) ||
    !timingSafeEqual(Buffer.from(sign({checkpoint:ticket.payload},secret),'hex'),Buffer.from(ticket.mac,'hex'))) return null
  const state=JSON.parse(inflateRawSync(Buffer.from(ticket.payload,'base64url'),{maxOutputLength:2000000}))
  return Date.now()-state.started<1800000 ? state : null
}

export function sign(report,secret) {
  return createHmac('sha256',secret).update('pip:v1:'+JSON.stringify(report)).digest('hex')
}
export function valid(report,signature,secret) {
  const age=Date.now()-Date.parse(report?.date)
  return age>=0 && age<900000 && typeof signature==='string' && /^[a-f0-9]{64}$/.test(signature) &&
    timingSafeEqual(Buffer.from(signature,'hex'),Buffer.from(sign(report,secret),'hex'))
}
export function formatReport(report) {
  const lines=[
    'PIP INTELLIGENCE  /  P2V Labs',report.score+' / 100 · HTML signals',report.date.slice(0,10),'',
    'Public HTML sample. These checks do not measure actual rankings, traffic or AI citations.',
    'XML sitemap · '+report.sitemap,report.skipped.length+' skipped requests or crawl notes','',
    ...report.groups.map(g=>g.name+' · '+g.passed+' of '+g.total+' checks passed'),
    '', 'WHERE TO START', ...report.actions.map(a=>a.label+' ('+a.count+') — '+a.fix)
  ]
  lines.push('', 'BUYER QUESTIONS · English keyword signals only')
  for(const q of report.questions) lines.push(q.question+' · '+q.paths.length+' page matches',q.tip)
  lines.push('', '30-DAY ACTION PLAN', ...report.plan.map(a=>a.period+' / '+a.label+' — '+a.fix))
  for (const b of report.broken) lines.push('HTTP '+b.status+' · '+b.path.replaceAll('.','[.]'))
  for(const page of report.pages) {
    // Keep scraped titles and arbitrary meta text out of outbound messages.
    lines.push('',page.url.replace(/^https:\/\//,'').replaceAll('.','[.]'),'')
    for(const c of page.checks) {
      const evidence=['Index directives','Mobile viewport','Document language'].includes(c.label)?'':' · '+c.evidence
      lines.push((c.ok?'PASS':'REVIEW')+' / '+c.group+' / '+c.label+evidence)
      if (!c.ok) lines.push(c.fix)
    }
  }
  return lines.concat('','Questions about the findings? Reply to hello@p2vlabs.in.').join('\n')
}
export async function sendReport(email,report,token,region='com',post=fetch) {
  if (!['in','com','eu','com.au','ca'].includes(region)) throw Error('Region')
  const result=await post('https://cpaas.zoho.'+region+'/v1.1/email',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{'Content-Type':'application/json',Authorization:'Zoho-enczapikey '+token.replace(/^Zoho-enczapikey\s+/i,'')},
    body:JSON.stringify({
      from:{address:'hello@p2vlabs.in',name:'P2V Labs'},
      to:[{email_address:{address:email}}],
      subject:'Your website audit from P2V Labs',
      textbody:formatReport(report),track_opens:false,track_clicks:false
    })
  })
  if (!result.ok) throw Error('Delivery failed')
}
