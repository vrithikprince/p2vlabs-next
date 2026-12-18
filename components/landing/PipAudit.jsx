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
      <g className="pip-hands" fill="#fffbed" strokeWidth="3">
        {[22,88].map(x=><g key={x} transform={'translate('+x+' 112)'}>
          <path d="M0 17C0 -3 31 -3 32 17C32 25 25 25 22 22C19 27 12 26 10 22C4 25 0 23 0 17Z"/>
          <path d="M10 22V15M22 22V15"/>
        </g>)}
      </g>
    </g>
  </svg>
}
import {post} from '../../lib/audit/client.mjs'
const note='Each category shows the percentage of checks passed in public HTML. The overall score averages those six percentages. GEO checks crawler access and entity markup. Performance checks source code only. Live rankings, AI citations and Core Web Vitals are not measured.'
const storageKey='pip-audit-v2'
function saveProgress(step) {
  try {
    if(step) sessionStorage.setItem(storageKey,JSON.stringify(step))
    else sessionStorage.removeItem(storageKey)
  } catch { /* In-memory progress still works in private mode. */ }
}
function download(report) {
  const lines=['Pip Intelligence by P2V Labs',report.score+' / 100',report.date,note,'Sitemap · '+report.sitemap,...report.skipped,
    ...report.groups.map(g=>g.name+' · '+g.passed+'/'+g.total+' passed'),'','Start here',
    ...report.actions.map(a=>a.label+' — '+a.fix)]
  lines.push('','30-day action plan',...report.plan.map(a=>a.period+' · '+a.label+' — '+a.fix))
  for(const b of report.broken) lines.push('HTTP '+b.status+' · '+b.path+' from '+(report.pages[b.source]?.url||'sitemap'))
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
function printReport(report) {
  const popup=window.open('','_blank')
  if(!popup) {window.alert('Allow pop-ups to print the report.');return}
  popup.opener=null
  const doc=popup.document
  doc.title='Pip Intelligence – '+new URL(report.pages[0].url).hostname
  const line=(tag,text)=>{
    const el=doc.createElement(tag)
    el.textContent=text
    doc.body.appendChild(el)
  }
  line('style','@page{margin:18mm}body{font:14px/1.45 Arial;color:#121735;overflow-wrap:anywhere}h1,h2{letter-spacing:-.04em}h2{color:#2346fa;border-top:2px solid;padding-top:12px}h1,h2,h3{break-after:avoid}p{break-inside:avoid}header{font:bold 14px monospace;border-bottom:6px solid #2346fa;padding:12px 0}article{break-before:page}small{display:block}')
  line('header','P2V LABS   /   PIP INTELLIGENCE    •    '+report.date.slice(0,10))
  line('h1',new URL(report.pages[0].url).hostname+'  ·  '+report.score+'/100')
  line('p',report.pages.length+' pages checked · Sitemap '+report.sitemap)
  for(const g of report.groups) line('p',g.name+'     '+g.score+'%   ·   '+g.passed+' of '+g.total+' checks passed')
  line('small',note)
  line('h2','30-day action plan')
  for(const a of report.plan) line('p',a.period+' · '+a.label+' ('+a.count+') — '+a.fix)
  line('h2','Buyer questions · English keyword signals')
  for(const q of report.questions) line('p',q.question+' · '+q.paths.length+' matched. '+q.tip)
  for(const b of report.broken) line('p','HTTP '+b.status+' · '+b.path+' from '+(report.pages[b.source]?.url||'sitemap'))
  for(const item of report.skipped) line('small',item)
  line('article','P2V LABS   /   PAGE FINDINGS')
  for(const p of report.pages) {
    line('h2',p.url)
    line('h3',p.title||'No title')
    for(const c of p.checks.filter(c=>!c.ok)) line('p',c.label+' · '+c.evidence+' — '+c.fix)
    line('small','Passed · '+p.checks.filter(c=>c.ok).map(c=>c.label).join(', '))
  }
  line('h2','P2V Labs · hello@p2vlabs.in')
  popup.print()
}
function Report({result,reset}) {
  const {report,signature}=result
  const [filter,setFilter]=useState('')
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
    <div className="pip-total"><strong>{report.score}<small>/100</small></strong><span>Pip Intelligence Score</span></div>
    <div className="pip-scores">{report.groups.map(g=><div key={g.name}>{g.name}<strong>{g.score}%</strong>{g.passed}/{g.total} passed</div>)}</div>
    <p className="pip-note">{note}</p>
    {report.actions.length>0&&<><h3>Start here</h3>
      {report.actions.map(a=><div className="pip-task" key={a.label}><b>{a.label} · {a.count} {a.count===1?'page':'pages'}</b><p>{a.fix}</p></div>)}</>}
    {!!report.plan.length&&<details><summary>Full 30-day action plan</summary>
      {report.plan.map(a=><div className="pip-task" key={a.label}><small>{a.period} · {a.count} affected</small><br/><b>{a.label}</b><p>{a.fix}</p></div>)}
    </details>}
    {!!report.broken.length&&<details><summary>Broken destinations · {report.broken.length}</summary>
      {report.broken.map(b=><div className="pip-task" key={b.path}><b>HTTP {b.status} · {b.path}</b><p>Discovered on {report.pages[b.source]?.url||'the sitemap'}</p></div>)}
    </details>}
    <h3>What buyers ask</h3>
    <p className="pip-note">English keyword matches point to possible answers. Check whether the copy actually answers each question.</p>
    {report.questions.map(q=><details key={q.question}>
      <summary>{q.question} · {q.paths.length ? q.paths.length+' matched' : 'No match'}</summary>
      {q.paths.length>0&&<b>{q.paths.join(' · ')}</b>}<p>{q.tip}</p>
    </details>)}
    <h3>Page findings</h3>
    {report.pages.length>5&&<input type="search" aria-label="Filter by path" value={filter} placeholder="Filter by path" onChange={e=>setFilter(e.target.value)}/>}
    {!report.pages.some(p=>new URL(p.url).pathname.toLowerCase().includes(filter.toLowerCase()))&&<p>No matching paths.</p>}
    {report.pages.filter(p=>new URL(p.url).pathname.toLowerCase().includes(filter.toLowerCase())).map(p=><details key={p.url}>
      <summary>{new URL(p.url).pathname} · {p.checks.filter(c=>!c.ok).length} to review</summary>
      <b>{p.title||'No title'}</b><p>{p.description}</p>
      {p.types.length>0&&<p>JSON-LD · {p.types.join(', ')}</p>}
      {[...p.checks].sort((a,b)=>Number(a.ok)-Number(b.ok)).map(c=><div key={c.label} className="pip-check">
        <small>{c.group} · {c.ok?'✓ Pass':'Review'}</small>
        <b>{c.label}</b><p>{c.evidence}</p>{c.fix&&<p>{c.fix}</p>}
      </div>)}
    </details>)}
    {!!report.skipped.length&&<details><summary>Skipped pages and crawl notes · {report.skipped.length}</summary>{report.skipped.map((s,i)=><p key={i} className="pip-note">{s}</p>)}</details>}
    <h3>Keep your report</h3>
    {signature&&!sent&&<form onSubmit={send}>
      <label htmlFor="pip-email">Email a copy from hello@p2vlabs.in</label>
      <div><input id="pip-email" required name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={254}/><button disabled={sending}>{sending?'Sending…':'Email me'}</button></div>
      <small>One report only. No newsletter. Send within 15 minutes.</small>
    </form>}
    {sent&&<p role="status">Report submitted to Zoho for delivery.</p>}
    {error&&<p role="alert">{error}</p>}
    <div className="pip-actions"><button onClick={()=>printReport(report)}>Print / Save PDF</button><button onClick={()=>download(report)}>Download .txt ↓</button><button onClick={reset}>New audit</button><a href="/contact">Talk to P2V ↗</a></div>
  </>
}
export default function PipAudit({exploring=false,standalone=false}) {
  const dialog=useRef(null)
  const [mood,setMood]=useState(0)
  const [deep,setDeep]=useState(false)
  const [progress,setProgress]=useState(null)
  const pause=useRef(false)
  useEffect(()=>{
    try {
      const saved=JSON.parse(sessionStorage.getItem(storageKey))
      if(saved?.ticket && saved.expires>Date.now()) setProgress(saved)
      else saveProgress(null)
    } catch {}
    return ()=>{pause.current=true}
  },[])
  const [busy,setBusy]=useState(false)
  const [retrying,setRetrying]=useState(false)
  const [site,setSite]=useState('')
  const [error,setError]=useState('')
  const [result,setResult]=useState(null)
  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const id=setInterval(()=>{
      if(!motion.matches&&!document.querySelector('main[data-still=true]'))setMood(n=>(n+1)%3)
    },4800)
    return ()=>clearInterval(id)
  },[])
  async function run(e) {
    e?.preventDefault()
    if(busy) return
    setError('')
    setBusy(true)
    pause.current=false
    const expires=progress?.expires||Date.now()+1800000
    try {
      let task=progress?{action:'continue',ticket:progress.ticket}:{action:'scan',deep,site:e.currentTarget.site.value.split(/[?#]/)[0]}
      do {
        const step=await post(task,()=>setRetrying(true))
        setRetrying(false)
        if(step.report) {
          setResult(step)
          setProgress(null)
          saveProgress(null)
          break
        }
        const saved={...step,expires}
        setProgress(saved)
        saveProgress(saved)
        task={action:'continue',ticket:step.ticket}
      } while(!pause.current)
    } catch(err){setError(err.message)}
    finally {setBusy(false);setRetrying(false);dialog.current?.scrollTo(0,0)}
  }
  const label=busy?'Checking…':progress?'Resume audit':result?'View report':null
  return <div className={standalone?'pip-host pip-inline':'pip-host'}>
    <button className="pip-launch" aria-label="Open Pip’s website audit" aria-haspopup="dialog" onClick={()=>dialog.current.showModal()}>
      <span className="pip-prompt" key={mood}>{label||prompts[mood]}</span>
      <strong className="pip-cta">{label||(exploring?'Free website audit':'Audit my website')} ↗</strong>
      <Pip mood={mood}/>
    </button>
    <dialog ref={dialog} className="pip-panel" aria-labelledby="pip-title">
      <div className="pip-top"><Pip mood={busy?1:0}/> PIP INTELLIGENCE<button aria-label="Close audit" onClick={()=>dialog.current.close()}>×</button></div>
      <div className="pip-body">
      {result?<Report result={result} reset={()=>{setResult(null);dialog.current.scrollTo(0,0)}}/>:<>
        <h2 id="pip-title">{progress?.domain||'Can people find you?'}</h2>
        {!busy&&!progress&&<>
          <p>Check search visibility, answer readiness and the path from visitor to customer.</p>
          <form onSubmit={run}>
            <div className="pip-modes">
              {[false,true].map(mode=><button type="button" key={String(mode)} aria-pressed={mode===deep} onClick={()=>setDeep(mode)}>
                {mode?'Deep audit':'Instant audit'}<small>Up to {mode?100:10} pages</small></button>)}
            </div>
            <label htmlFor="pip-site">Your website</label>
            <div><input id="pip-site" name="site" value={site} onChange={e=>setSite(e.target.value)} placeholder="example.com" required maxLength={500} autoCapitalize="none" inputMode="url"/><button>Run audit ↗</button></div>
          </form>
          <p className="pip-note">Public HTTPS pages only. We start at the homepage. No email required. Keep this tab open while scanning. Saved progress expires after 30 minutes.</p>
        </>}
        {(busy||progress)&&<>
          {retrying&&<p role="status">Connection interrupted. Retrying this batch…</p>}
          <p role="status">{progress?progress.count+' pages checked · up to '+progress.limit:'Checking crawler rules and reading your first pages…'}</p>
          <progress value={progress?.count} max={progress?.limit||(deep?100:10)}/>
          <div className="pip-actions">{busy?<button onClick={e=>{pause.current=true;e.currentTarget.disabled=true;e.currentTarget.textContent='Pausing…'}}>Pause after batch</button>:<>
            <button onClick={()=>run()}>Resume audit</button>
            <button onClick={()=>{setProgress(null);saveProgress(null);setError('')}}>Discard</button></>}</div>
        </>}
        {error&&<p role="alert">{error}</p>}
      </>}
      </div>
    </dialog>
  </div>
}
