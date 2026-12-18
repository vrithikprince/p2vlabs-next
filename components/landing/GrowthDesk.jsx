'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import PipAudit from './PipAudit'
import SolarOrbit from './SolarOrbit'
import PixelField from './PixelField'
// Relative to the camera, the largest sticker. Preserve the ratios at every breakpoint.
const sizes={search:.63,computer:.69,growth:.87,camera:1,folder:.55,rocket:.76,disk:.37,planet:.49,star:.43,tape:.46}
const items = [
 ['search','SEO',16,28,17,-12,17,24,'/services/seo'],
 ['computer','AEO',51,16,13,5,50,19,'/services/ai-search-visibility'],
 ['growth','Growth',84,26,16,9,83,25,'/services'],
 ['camera','Production',16,71,19,-9,17,67,'/production'],
 ['folder','Our work',49,74,12,7,50,72,'/reel'],
 ['rocket','Partners',83,70,18,10,83,67,'/agency-partners'],
 ['disk','Insights',33,16,8,13,10,35,'/blog'],
 ['planet','About',67,14,10,5,89,35,'/about'],
 ['star','Pricing',30,79,8,6,12,84,'/packages'],
 ['tape','Films',67,80,9,-13,88,84,'/vlog']
]
function bubbles(steam) {
 return Array.from({length:steam?5:14},(_,i)=>
  <rect key={i} x={steam?396+i*7%15:386+i*13%37} y={steam?-1:80-i%7} width={3+i%4} height={3+i%4} rx={steam?0:3}
    style={{'--t':(680+i%6*124)+'ms','--delay':(-i*273)+'ms','--dy':steam?'-27px':'-36px'}}/>)
}
export default function GrowthDesk(){
 const root=useRef(null)
 const [exploring,setExploring]=useState(false)
 useEffect(()=>{
   const sync=()=>setExploring(location.hash==='#lab')
   sync()
   window.addEventListener('hashchange',sync)
   return ()=>window.removeEventListener('hashchange',sync)
 },[])
 function switchMode(next){
   history.replaceState(history.state,'',location.pathname+location.search+(next?'#lab':''))
   setExploring(next)
   requestAnimationFrame(()=>root.current.querySelector(next?'.lab-return':'.lab-enter')?.focus({preventScroll:true}))
 }
 useEffect(()=>{
 const desk=root.current
 const $=id=>desk.querySelector(id)
 let tracks=[]
function finish(){
 tracks.forEach(a=>a.cancel())
 tracks=[]
 desk.classList.remove('playing')
}
function play(){
 finish()
 desk.classList.add('playing')
 const length=4100
 function track(id,keys){
  const a=$(id).animate(keys.map(([time,transform,opacity=1,easing='ease-in-out'])=>({offset:time/length,transform,opacity,easing})),{duration:length,fill:'both'})
  tracks.push(a)
  return a
 }
 const shift=x=>'translateX('+x+'px)'
 const move=(x,y,s=1)=>'translate('+x+'px,'+y+'px) scale('+s+')'
 const flask=track('#beaker',[
  [0,move(-148,-7,1.36)],[790,move(-148,-7,1.36)],[1390,move(6,0)],[1530,'none'],[length,'none']
 ])
 // The shoulders of P and V meet under the first impact.
 for(const [id,x] of [['#p',35],['#v',-35]]){
  track(id,[[0,shift(x-25),0],[1000,shift(x-25),0],[1440,shift(x)],
   [2070,shift(x)],[2160,move(x,5)],[2300,shift(x)],
   [2690,shift(x)],[3020,shift(-Math.sign(x)*4)],[3210,'none'],[length,'none']])
 }
 for(const [id,x,start] of [['#la',40,1320],['#s',-16,1430]]){
  track(id,[[0,shift(x),0],[start,shift(x),0],[start+340,'none'],[length,'none']])
 }
 track('#two',[
  [0,move(0,-226),0],[1540,move(0,-226),0],[1650,move(0,-220),1,'ease-in'],
  [2070,move(0,-89),1,'ease-out'],[2160,'translateY(-84px) scale(1.1,.82)',1,'ease-out'],
  [2580,move(0,-197),1,'ease-in'],[3140,move(0,0),1,'ease-out'],
  [3220,'scale(1.09,.87)'],[3330,move(0,-9)],[3470,'none'],[length,'none']
 ])
 flask.onfinish=finish
}

 const escape=e=>{if(e.key==='Escape')finish()}
 const skip=$('#skip'), replay=$('#replay')
 skip.onclick=()=>{finish();try{sessionStorage.setItem('growth-intro','1')}catch{}}
 replay.onclick=play
 window.addEventListener("pip:replay",play)
 document.addEventListener('keydown',escape)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash && window.scrollY===0){
   try {
     if(!sessionStorage.getItem('growth-intro')){
       play()
       // Only record a completed mount, including React development remounts.
       tracks[0].finished.then(()=>{try{sessionStorage.setItem('growth-intro','1')}catch{}}).catch(()=>{})
     }
   } catch { play() }
 }
 return ()=>{window.removeEventListener("pip:replay",play);document.removeEventListener('keydown',escape);finish();skip.onclick=replay.onclick=null}
 },[])
 return <section className="desk" data-exploring={exploring} ref={root}>
 <div className="mobile-sky" aria-hidden="true">
   <img src="/growth-lab/planet.svg" alt=""/>
   <svg viewBox="0 0 400 140" preserveAspectRatio="none"><path d="M-10 155Q135 6 440 22" fill="none" stroke="currentColor" strokeDasharray="4 5"/></svg>
   <img src="/growth-lab/jupiter.svg" alt=""/><img src="/growth-lab/uranus.svg" alt=""/>
 </div>
 <PixelField/><SolarOrbit/>
 <div className="centre">
 <button id="mix" aria-label="Assemble a pixel flask" title="Mix the pixels"><svg id="logo" viewBox="-5 -32 519 141" role="img" aria-label="P2V Labs" fill="currentColor">
<defs>
<clipPath id="glass"><path d="M396 4H411V29Q411 33 414 40L435 78Q439 88 427 88H380Q368 88 372 78L393 40Q396 33 396 29Z"/></clipPath>
<linearGradient id="blue" x2="0" y2="1"><stop stopColor="#498aff"/><stop offset="1" stopColor="#1230eb"/></linearGradient>
</defs>
<g id="letters">
<path id="p" fillRule="evenodd" d="M1 90V1H37C82 1 81 62 37 62H22V90ZM22 19V44H35C52 44 52 19 35 19Z"/>
<path id="v" d="M137 1H160L180 63L200 1H222L191 90H168Z"/>
<path id="two" fill="#193bff" d="M72 90V75C84 61 112 44 112 29C112 14 92 14 92 32H71C71 -12 134 -10 134 27C134 47 117 59 101 72H135V90Z"/>
</g>
<path id="la" fillRule="evenodd" d="M241 1H263V71H296V90H241ZM302 44C305 14 363 11 363 46V90H344V83C331 100 299 92 299 72C299 45 333 54 343 46C343 36 325 35 322 44ZM343 59C337 63 319 60 319 71C319 81 344 80 343 59Z"/>
<g id="beaker">
<g clipPath="url(#glass)">
<rect x="367" width="75" height="90" fill="#d4edff"/>
<path className="wave back" fill="#79c6ff" d="M320 43q14 -10 28 0t28 0t28 0t28 0t28 0t28 0V94H320Z"/>
<path className="wave" fill="url(#blue)" d="M320 49q14 -10 28 0t28 0t28 0t28 0t28 0t28 0V94H320Z"/>
<g id="foam" fill="white">{bubbles(false)}</g>
<path d="M400 10V31Q400 36 396 44L379 78" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".65"/>
</g>
<path d="M396 4H411V29Q411 33 414 40L435 78Q439 88 427 88H380Q368 88 372 78L393 40Q396 33 396 29ZM392 3H415" stroke="currentColor" fill="none" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
<path fill="#ceff35" d="M389 73h7v7h-7zm8-9h7v7h-7zm9 9h7v7h-7z"/>
<g id="steam" fill="none" stroke="#193bff" strokeWidth="2">{bubbles(true)}</g>
</g>
<path id="s" d="M501 44H482C480 34 461 34 461 42C461 51 503 43 503 70C503 99 443 101 441 69H461C463 80 483 80 483 72C483 62 442 70 442 43C442 14 499 15 501 44Z"/>
</svg></button>
 <h1 className="agency-line">SEO, AEO &amp; Online Growth Agency</h1>
 <p>Get found. Get <em>chosen.</em></p>
 </div>
 <div id="objects">{items.map(([asset,label,x,y,w,r,mx,my,path],i)=>
 <Link key={asset} aria-label={label} title={label} className={i<6?"object":"object extra"} href={path} style={{'--x':x+'%','--y':y+'%','--w':w+'vw','--sticker-scale':sizes[asset],'--r':r+'deg','--mx':mx+'%','--my':my+'%','--lag':i*55+'ms'}}>
 <img src={'/growth-lab/'+asset+'.svg'} alt="" width="514" height="514"/><span>{label} ↗</span></Link>)}</div>
 <nav aria-label="Explore"><Link href="/reel">Work</Link><Link href="/services">Services</Link><Link href="/about">About</Link><Link href="/blog">Insights</Link><Link href="/contact">Let’s talk ↗</Link></nav>
 <button id="skip">Skip intro →</button>
 <div className="mobile-stage">
   <div className="mobile-pitch">
     <div className="pitch-kicker">SEO &nbsp; / &nbsp; AEO &nbsp; / &nbsp; ONLINE GROWTH</div>
     <div className="pitch-title" role="heading" aria-level="1">Get found.<br/><span>Get chosen.<svg aria-hidden="true" viewBox="0 0 180 18"><path fill="currentColor" d="M1 15Q73 -8 167 5Q179 6 178 13Q177 16 173 14Q115 1 5 18Z"/></svg></span></div>
     <p>We help brands show up on Google and in AI answers.</p>
   </div>
   <PipAudit exploring={exploring}/>
   <button className="lab-enter" onClick={()=>switchMode(true)}>Explore the Lab <span>→</span></button>
   <button className="lab-return" onClick={()=>switchMode(false)}>← Back home</button>
   <nav className="mobile-links" aria-label="Main links">
     <Link href="/services">Services</Link><Link href="/reel">Work</Link><Link href="/contact">Let’s talk ↗</Link>
   </nav>
 </div>
 </section>
}