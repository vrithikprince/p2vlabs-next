'use client'
import {useEffect,useRef,useState} from 'react'

const prompts=['Pehle audit kar le?', 'Website Audit?', 'Improve Online Presence']
function Pip({mood}) {
  return <svg viewBox="0 0 140 140" aria-hidden="true" className="pip-face">
    <g stroke="#10132e" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <g transform="rotate(-9 70 70)">
        <path d="M55 34H85V58L115 106Q125 128 101 128H39Q15 128 25 106L55 58Z" fill="#cef1ff" stroke="#fffbed" strokeWidth="14"/>
        <path d="M55 34H85V58L115 106Q125 128 101 128H39Q15 128 25 106L55 58Z" fill="#cef1ff"/>
        <path d="M50 65Q64 60 75 65T92 68L114 107Q123 127 101 127H39Q18 127 26 107Z" fill="#2348ff"/>
        <path d="M63 43V55M45 78L33 100" stroke="white" strokeWidth="5"/>
        <rect x="48" y="27" width="44" height="12" rx="6" fill="#fffbed"/>
        <g fill="#ceff35" strokeWidth="2.5">
          <path d="M53 11h11v11H53zM68 2h9v9h-9zM79 15h8v8h-8z"/>
        </g>
        <g fill="#fffbed">
          <ellipse cx="57" cy="85" rx="11" ry="14"/>
          {mood===0?<path d="M78 88q7-13 16-3" fill="none" stroke="white" strokeWidth="6"/>:<ellipse cx="83" cy="85" rx="11" ry="14"/>}
        </g>
        <g fill="#10132e">
          <circle cx={mood===1?54:60} cy="83" r="4"/>
          {mood!==0&&<circle cx={mood===1?80:86} cy="83" r="4"/>}
          {mood===1?<circle cx="69" cy="109" r="5"/>:<path d="M55 105Q70 110 85 103Q75 128 55 105Z" fill="#ceff35"/>}
        </g>
      </g>
      <path d="M32 91C-49 163 173 81 126 59L111 59" stroke="#fffbed" strokeWidth="10" fill="none"/>
      <path d="M32 91C-49 163 173 81 126 59L111 59" strokeWidth="3" fill="none"/>
      <circle cx="117" cy="84" r="9" fill="#ceff35"/>
    </g>
  </svg>
}
async function post(data) {
  const res=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(32000)})
  const result=await res.json().catch(()=>null)
  if (!res.ok || !result) throw Error(result?.error||'The audit service is unavailable. Please retry.')
  return result
}
const note='Based on public HTML before JavaScript runs. Some checks use English wording. Results show signals to review, not rankings, AI citations or measured traffic.'
function download(report) {
  const lines=['P2V Labs · Website audit',report.date,note,'Sitemap · '+report.sitemap,...report.skipped,
    ...report.groups.map(g=>g.name+' · '+g.passed+'/'+g.total+' passed'),'','Start here',
    ...report.actions.map(a=>a.label+' — '+a.fix)]
  lines.push('','Buyer questions · English keyword signals only')
  for(const q of report.questions) lines.push(q.question+' · '+(q.paths.join(', ')||'No match'),q.tip)
  for(const page of report.pages) {
    lines.push('',page.url,page.title,page.description,page.types.join(', '))
    for(const c of page.checks) lines.push([c.ok?'Pass':'Review',c.group,c.label,c.evidence,c.fix].filter(Boolean).join(' · '))
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
  a.download='P2V-website-audit.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function Report({result,reset}) {
  const {report,signature}=result
  const [sending,setSending]=useState(false)
  const [sent,setSent]=useState(false)
  const [error,setError]=useState('')
  async function send(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await post({action:'send',report,signature,email:e.currentTarget.email.value.trim()})
      setSent(true)
    } catch(err) {setError(err.message)} finally {setSending(false)}
  }
  return <>
    <h2 id="pip-title">{new URL(report.pages[0].url).hostname}</h2>
    <p>{report.pages.length} {report.pages.length===1?'page':'pages'} checked · XML sitemap · {report.sitemap.toLowerCase()}</p>
    <div className="pip-scores">{report.groups.map(g=><div key={g.name}>{g.name}<strong>{g.passed}/{g.total}</strong>passed</div>)}</div>
    <p className="pip-note">{note}</p>
    {report.actions.length>0&&<><h3>Start here</h3>
      {report.actions.map(a=><div className="pip-task" key={a.label}><b>{a.label} · {a.count} {a.count===1?'page':'pages'}</b><p>{a.fix}</p></div>)}</>}
    <h3>What buyers ask</h3>
    <p className="pip-note">English keyword matches point to possible answers. Check whether the copy actually answers each question.</p>
    {report.questions.map(q=><details key={q.question}>
      <summary>{q.question} · {q.paths.length ? q.paths.length+' matched' : 'No match'}</summary>
      {q.paths.length>0&&<b>{q.paths.join(' · ')}</b>}<p>{q.tip}</p>
    </details>)}
    <h3>Page findings</h3>
    {report.pages.map(p=><details key={p.url}>
      <summary>{new URL(p.url).pathname} · {p.checks.filter(c=>!c.ok).length} to review</summary>
      <b>{p.title||'No title'}</b><p>{p.description}</p>
      {p.types.length>0&&<p>JSON-LD · {p.types.join(', ')}</p>}
      {[...p.checks].sort((a,b)=>Number(a.ok)-Number(b.ok)).map(c=><div key={c.label} className="pip-check">
        <small>{c.group} · {c.ok?'✓ Pass':'Review'}</small>
        <b>{c.label}</b><p>{c.evidence}</p>{c.fix&&<p>{c.fix}</p>}
      </div>)}
    </details>)}
    {report.skipped.map((s,i)=><p key={i} className="pip-note">{s}</p>)}
    <h3>Keep your report</h3>
    {signature&&!sent&&<form onSubmit={send}>
      <label htmlFor="pip-email">Email a copy from hello@p2vlabs.in</label>
      <div><input id="pip-email" required name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={254}/><button disabled={sending}>{sending?'Sending…':'Email me'}</button></div>
      <small>One report only. No newsletter. Send within 15 minutes.</small>
    </form>}
    {sent&&<p role="status">Report submitted to Zoho for delivery.</p>}
    {error&&<p role="alert">{error}</p>}
    <div className="pip-actions"><button onClick={()=>download(report)}>Download .txt ↓</button><button onClick={reset}>New audit</button><a href="/contact">Talk to P2V ↗</a></div>
  </>
}
export default function PipAudit() {
  const dialog=useRef(null)
  const [mood,setMood]=useState(0)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [result,setResult]=useState(null)
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id=setInterval(()=>setMood(n=>(n+1)%3),4800)
    return ()=>clearInterval(id)
  },[])
  async function run(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {setResult(await post({action:'scan',site:e.currentTarget.site.value.split(/[?#]/)[0]}))}
    catch(err){setError(err.message)}
    finally {setBusy(false);dialog.current?.scrollTo(0,0)}
  }
  return <>
    <button className="pip-launch" aria-label="Open Pip’s website audit" aria-haspopup="dialog" onClick={()=>dialog.current.showModal()}>
      <span key={mood}>{prompts[mood]}</span><Pip mood={mood}/>
    </button>
    <dialog ref={dialog} className="pip-panel" aria-labelledby="pip-title">
      <div className="pip-top"><Pip mood={busy?1:0}/> PIP / WEBSITE AUDIT<button aria-label="Close audit" onClick={()=>dialog.current.close()}>×</button></div>
      <div className="pip-body">
      {result?<Report result={result} reset={()=>{setResult(null);dialog.current.scrollTo(0,0)}}/>:<>
        <h2 id="pip-title">Can people find you?</h2>
        <p>Check your homepage and up to four linked pages for SEO, answer readiness and visitor experience.</p>
        <form onSubmit={run}>
          <label htmlFor="pip-site">Your website</label>
          <div><input id="pip-site" name="site" placeholder="example.com" required maxLength={500} autoCapitalize="none" inputMode="url" disabled={busy}/><button disabled={busy}>{busy?'Checking…':'Run audit ↗'}</button></div>
        </form>
        {busy?<p role="status">Reading public pages and checking crawler rules…</p>:<p className="pip-note">Public HTTPS sites only. We start at the homepage and ignore any private query parameters. No email required.</p>}
        {error&&<p role="alert">{error}</p>}
      </>}
      </div>
    </dialog>
  </>
}
