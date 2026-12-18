'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect,useState} from 'react'
const pages=[['/services','Services'],['/production','Production'],['/reel','Work'],['/agency-partners','Partners'],['/packages','Pricing'],['/blog','Insights'],['/about','About'],['/contact','Let’s talk ↗']]
const extras=[['/vlog','Films'],['/search','Search'],['/about#faq','FAQ'],['mailto:hello@p2vlabs.in','Email'],['https://wa.me/917048824616','WhatsApp'],['https://clients.p2vlabs.in/login','Client login ↗'],['https://founders.p2vlabs.in/founders','Founders ↗']]
export default function RootClient({children}){
 const path=usePathname(),home=path==='/'
 const [still,setStill]=useState(false)
 const [mode,setMode]=useState('auto'),[night,setNight]=useState(false)
 useEffect(()=>{try{setMode(localStorage.getItem('p2v-mode')||'auto')}catch{}},[])
 useEffect(()=>{
  const sync=()=>{
   const h=new Date().getHours(), dark=mode==='auto'?h<6||h>=18:mode==='night'
   document.documentElement.dataset.light=dark?'night':'day'
   setNight(dark)
  }
  sync()
  const t=setInterval(sync,30000)
  document.addEventListener('visibilitychange',sync)
  return ()=>{clearInterval(t);document.removeEventListener('visibilitychange',sync)}
 },[mode])
 function choose(m){setMode(m);try{localStorage.setItem('p2v-mode',m)}catch{}}
 const links=entries=>entries.map(([url,label])=><Link key={url} href={url} aria-current={path===url?'page':undefined} onClick={e=>{const d=e.currentTarget.closest('details');if(d)d.open=false}}>{label}</Link>)
 return <>
 <a href="#lab-content" className="lab-skip">Skip to content</a>
 <header className={'console '+(home?'on-desk':'')}>
 <Link aria-label="P2V Labs home" className="signature" href="/"><img src="/growth-lab/mark.svg" width="31" height="38" alt=""/><span>{home?'Pixels to Visuals':'P2V Labs'}</span>{home&&<b className="phone-logo" aria-hidden="true">P<span>2</span>V La<img src="/growth-lab/mark.svg" alt=""/>s</b>}</Link>
 {!home&&<nav aria-label="Main">{links(pages)}</nav>}
 <div className="tools">
 <div className="light-switch">
 <button title={night?'Switch to day':'Switch to night'} aria-label={night?'Switch to day':'Switch to night'} onClick={()=>choose(night?'day':'night')}>
 <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{night?<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>:<><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>}</svg>
 </button>
 <button title="Follow local time · Day from 6 am to 6 pm" aria-pressed={mode==='auto'} onClick={()=>choose('auto')}>Auto</button></div>
 <details key={path} onKeyDown={e=>{if(e.key==='Escape')e.currentTarget.open=false}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false}}>
 <summary aria-label="Site directory">☰</summary><nav aria-label="Directory">{links([...pages,...extras])}
 <button className="phone-tool" aria-pressed={mode==='auto'} onClick={()=>choose('auto')}>Auto theme</button>
 {home&&<><button className="phone-tool" aria-pressed={still} onClick={()=>setStill(!still)}>{still?'Resume motion':'Pause motion'}</button>
 <button className="phone-tool" onClick={e=>{e.currentTarget.closest('details').open=false;window.dispatchEvent(new Event('pip:replay'))}}>Replay intro</button></>}</nav></details>
 </div></header>
 <main id="lab-content" data-still={still} key={path} className={home?'lab-home':'lab-pages'} data-route={path.split('/')[1]}>{children}</main>
 </>
}
