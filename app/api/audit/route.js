import {batch,finish,AuditError} from '../../../lib/audit/crawl.mjs'
import {sign,valid,sendReport,checkpoint,restore} from '../../../lib/audit/delivery.mjs'
import {createHash,randomBytes} from 'node:crypto'

export const runtime='nodejs'
export const maxDuration=30
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(error,status=400)=>reply({error},status)

// Local burst protection. Set cross-instance limits at the deployment edge.
const limits=new Map()
const localSecret=process.env.NODE_ENV==='development'?randomBytes(32).toString('hex'):null
function allowed(key,count) {
  const now=Date.now()
  for (const [k,v] of limits) if (v.until<=now) limits.delete(k)
  if (limits.size>=5000) return false
  const id=createHash('sha256').update(key).digest('hex')
  const entry=limits.get(id)||{until:now+900000,hits:0}
  limits.set(id,entry)
  return ++entry.hits<=count
}
async function body(request) {
  let size=0
  const chunks=[]
  for await (const chunk of request.body) {
    size+=chunk.length
    if(size>1800000) throw new Error()
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}
export async function POST(req) {
  const origin=req.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host!==req.headers.get('host') ||
      req.headers.get('content-type')?.split(';')[0]!=='application/json') return fail('Use the form on our website.',403)
  const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'local'
  if(!allowed('post:'+ip,100)) return fail('Please try again in 15 minutes.',429)
  let data
  try {data=await body(req)} catch {return fail('Invalid request.')}
  const token=process.env.ZOHO_AUDIT_TOKEN
  const secret=process.env.AUDIT_SIGNING_SECRET
  const enabled=token && secret?.length>=32
  const key=secret?.length>=32?secret:localSecret
  if (data?.action==='send') {
    if(!enabled) return fail('Email delivery is unavailable. Download your report instead.',503)
    const {report,signature,email}=data
    if(typeof email!=='string'||email.length>254||!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i.test(email))
      return fail('Enter a valid email address.')
    if(!valid(report,signature,secret)) return fail('This report expired. Run a fresh audit.')
    if(!allowed('mail:'+ip,3)||!allowed('to:'+email.toLowerCase(),2)||!allowed(signature,1))
      return fail('Email limit reached. Download your report instead.',429)
    try {
      await sendReport(email,report,token,process.env.ZOHO_AUDIT_REGION)
      return reply({sent:true})
    } catch {
      return fail('Zoho could not accept this report. Please download a copy.',502)
    }
  }
  const resume=data?.action==='continue'
  if(!resume && data?.action!=='scan') return fail('Unknown action.')
  if(!resume && !allowed('scan:'+ip,6)) return fail('Please try again in 15 minutes.',429)
  if(!resume && data.deep===true && !key) return fail('Deep audits are not configured yet. Try Instant.')
  try {
    const state=resume?restore(data.ticket,key):null
    if(resume && !state) return fail('This audit expired. Start a new audit.')
    if(state && !allowed('step:'+ip+':'+data.ticket.mac,3)) return fail('Please restart this audit.',429)
    const step=await batch(data.site,state,data.deep===true,undefined,Boolean(key))
    if(step.state && key) {
      return reply({ticket:checkpoint(step.state,key),count:step.state.pages.length,
        limit:step.state.limit,domain:new URL(step.state.root).hostname})
    }
    if(step.state) step.state.skipped.push('Time limit reached. Results cover completed pages.')
    const report=step.report || finish(step.state)
    return reply({report,signature:enabled?sign(report,secret):null})
  } catch(e) {
    return fail(e instanceof AuditError?e.message:'Could not read this public HTTPS site. Check the domain or try again later.',422)
  }
}
