'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import Link from 'next/link'

const dateFormat=new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
const stamp=p=>Date.parse(p.published_at)||0
const fallback='/growth-lab/computer.svg'

export default function Journal({posts}){
 const ordered=useMemo(()=>[...posts].sort((a,b)=>stamp(b)-stamp(a)||a.slug.localeCompare(b.slug)),[posts])
 const [index,select]=useState(0)
 const [position,paint]=useState(0)
 const motion=useRef({x:0,v:0,frame:0,drag:null,blockClick:false})
 const m=motion.current
 const count=ordered.length
 const wrap=n=>((n%count)+count)%count
 // Keep the spring on a continuous axis so the last and first cards are neighbours.
 const slots=count===2?[...ordered,...ordered]:ordered
 useEffect(()=>{
  let i=0
  try{i=Math.max(0,ordered.findIndex(p=>p.slug===sessionStorage.getItem('p2v-reading')));sessionStorage.removeItem('p2v-reading')}catch{}
  m.x=i;select(i);paint(i)
  return ()=>cancelAnimationFrame(m.frame)
 },[ordered,m])
 function settle(target,velocity=0){
  cancelAnimationFrame(m.frame)
  const goal=count>1?target:0
  select(goal)
  m.v=velocity
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){m.x=goal;paint(goal);return}
  let prev=performance.now()
  function tick(now){
   const dt=Math.min(.032,Math.max(.001,(now-prev)/1000))
   prev=now
   // Substeps keep the spring stable on slow displays.
   for(let k=0;k<4;k++){
    m.v+=((goal-m.x)*225-25*m.v)*dt/4
    m.x+=m.v*dt/4
   }
   if(Math.abs(goal-m.x)<.001&&Math.abs(m.v)<.015){m.x=goal;m.v=0}
   else m.frame=requestAnimationFrame(tick)
   paint(m.x)
  }
  m.frame=requestAnimationFrame(tick)
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||e.metaKey||e.ctrlKey)return
  m.blockClick=false
  m.drag={id:e.pointerId,x:e.clientX,y:e.clientY,prev:e.clientX,time:e.timeStamp,v:0,width:Math.min(e.currentTarget.clientWidth*.78,460)}
 }
 function move(e){
  const d=m.drag
  if(!d||e.pointerId!==d.id)return
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(!d.started){
   if(Math.max(Math.abs(dx),Math.abs(dy))<6)return
   if(Math.abs(dy)>Math.abs(dx)){m.drag=null;return}
   e.currentTarget.setPointerCapture(d.id)
   cancelAnimationFrame(m.frame)
   d.started=true;d.base=m.x;m.blockClick=true
  }
  const elapsed=Math.max(1,e.timeStamp-d.time)
  d.v=.6*d.v+.4*(d.prev-e.clientX)/elapsed
  d.prev=e.clientX;d.time=e.timeStamp
  const x=d.base-dx/d.width
  m.x=count>1?d.base+Math.max(-1,Math.min(1,x-d.base)):0
  paint(m.x)
 }
 function end(e){
  const d=m.drag
  if(!d||e.pointerId!==d.id)return
  m.drag=null
  if(!d.started)return
  const velocity=e.timeStamp-d.time>90?0:d.v
  const distance=d.x-e.clientX
  const direction=Math.abs(velocity)>.35?Math.sign(velocity):Math.abs(distance)>d.width*.18?Math.sign(distance):0
  settle(e.type==='pointerup'?index+direction:index,Math.max(-4,Math.min(4,velocity*1000/d.width)))
 }
 return <>
 <div className="shelf-head"><h1>Field notes.</h1><Link href="/search">Search ↗</Link></div>
 <section className="journal" aria-label="Published articles, newest first" aria-roledescription="carousel"
 onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();settle(index+(e.key==='ArrowLeft'?-1:1))}}}>
 <div className="fan" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
 onDragStart={e=>e.preventDefault()}>
 {slots.map((post,slot)=>{
  const i=slot%count
  const logical=slot+Math.round((position-slot)/slots.length)*slots.length
  const offset=logical-position,dist=Math.abs(offset),side=Math.sign(offset)
  const visible=dist<2.4,active=logical===index
  const blur=Math.min(6,Math.max(0,dist-.12)*4.6)
  const x=side*(Math.min(1,dist)*70+Math.max(0,dist-1)*24)
  const cover=post.cover_image_url?.replace(/^https:\/\/p2vlabs\.in\/editorial\//,'/editorial/')||fallback
  return <Link className="note" key={slot} href={'/blog/'+post.slug} prefetch={false}
    draggable={false} tabIndex={active?0:-1} aria-hidden={!active} hidden={!visible}
    style={{filter:blur?'blur('+blur+'px)':'none',transform:'translate3d('+x+'%,'+Math.min(5,dist*3)+'%,0) rotate('+offset*5+'deg) scale('+(1-Math.min(2,dist)*.14)+')',zIndex:100-Math.round(dist*25),opacity:Math.max(0,1-Math.max(0,dist-1)*.85)}}
    onClick={e=>{
     if(m.blockClick&&e.detail){e.preventDefault();m.blockClick=false;return}
     if(!active){e.preventDefault();settle(logical);return}
     try{sessionStorage.setItem('p2v-reading',post.slug)}catch{}
    }}>
    <div className="note-photo">{visible&&<img src={cover} alt={post.cover_image_alt||''} draggable={false}
     onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}}/>}</div>
    <div className="note-body">
     <div className="note-meta"><time dateTime={post.published_at||undefined}>{stamp(post)?dateFormat.format(stamp(post)):'Journal'}</time><span>№ {String(ordered.length-i).padStart(2,'0')}</span></div>
     <h2>{post.title}</h2>
     <span className="note-read">Read article ↗</span>
    </div>
   </Link>
 })}
 </div>
 <div className="turn"><button aria-label="Previous article" disabled={count===1} onClick={()=>settle(index-1)}>←</button>
 <span aria-live="polite" aria-label={ordered[wrap(index)]?.title}>{wrap(index)+1} / {ordered.length}</span>
 <button aria-label="Next article" disabled={count===1} onClick={()=>settle(index+1)}>→</button></div>
 <p className="gesture">Swipe or drag to browse · Select a card to read</p>
 </section></>
}
