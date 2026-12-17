'use client'
import {Children,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
export function Deck({art,kicker,title,subtitle,labels,children,action='Let’s talk',href='/contact'}){
 const [active,set]=useState(0)
 useEffect(()=>{
  function sync(){const n=labels.findIndex(t=>t.toLowerCase().replaceAll(' ','-')===location.hash.slice(1));set(Math.max(0,n))}
  sync();window.addEventListener('hashchange',sync)
  return ()=>window.removeEventListener('hashchange',sync)
 },[labels])
 return <section className="spread">
 <div className="cover">
 <img alt="" src={'/growth-lab/'+art+'.svg'}/>
 <span className="lab-tag">{kicker}</span>
 <h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}
 <Link className="lab-button" href={href}>{action} ↗</Link>
 </div>
 <div className="sheet">
 {labels.length>1&&<div className="tabs">{labels.map((label,i)=><button key={label} aria-pressed={active===i} onClick={()=>{set(i);history.replaceState(history.state,'','#'+label.toLowerCase().replaceAll(' ','-'))}}>{label}</button>)}</div>}
 {Children.toArray(children).map((child,i)=><div className="leaf" role="group" aria-label={labels[i]} key={i} hidden={i!==active}>{child}</div>)}
 </div>
 </section>
}
function Controls({index,count,onChange}){
 return <div className="turn" role="group" aria-label="Pagination"><button aria-label="Previous page" disabled={index===0} onClick={()=>onChange(index-1)}>←</button><span aria-live="polite">{index+1} / {count}</span><button aria-label="Next page" disabled={index>=count-1} onClick={()=>onChange(index+1)}>→</button></div>
}
export function Pages({children,per=3,wide=false}){
 const cards=Children.toArray(children),[idx,set]=useState(0),[size,resize]=useState(per)
 useEffect(()=>{
  const update=()=>resize(innerWidth<(wide?730:1120)?1:innerWidth<1050?Math.min(2,per):per)
  update();window.addEventListener('resize',update);return ()=>window.removeEventListener('resize',update)
 },[per,wide])
 const count=Math.max(1,Math.ceil(cards.length/size)),index=Math.min(count-1,idx)
 return <div className={'pages'+(wide?' wide':'')}>
 <div className="tray" key={index} style={{'--cols':Math.min(size,cards.length)}}>{cards.map((card,i)=><div key={i} hidden={Math.floor(i/size)!==index}>{card}</div>)}</div>
 {count>1&&<Controls index={index} count={count} onChange={set}/>}</div>
}
export function Reader({children}){
 const node=useRef(),[index,set]=useState(0),[count,total]=useState(1)
 useEffect(()=>{
  const el=node.current
  function measure(){
   const n=Math.max(1,Math.round((el.scrollWidth+36)/(el.clientWidth+36)))
   total(n);set(i=>Math.min(n-1,i))
   el.scrollLeft=Math.min(n-1,index)*(el.clientWidth+36)
  }
  const ro=new ResizeObserver(measure);ro.observe(el)
  let live=true
  document.fonts.ready.then(()=>{if(live)measure()})
  el.addEventListener('load',measure,true)
  return ()=>{live=false;ro.disconnect();el.removeEventListener('load',measure,true)}
 },[index])
 return <div className="reader"><div ref={node} tabIndex={0} role="region" aria-label="Article pages" className="columns" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();set(Math.min(count-1,Math.max(0,index+(e.key==='ArrowRight'?1:-1))))}}} onScroll={e=>set(Math.max(0,Math.min(count-1,Math.round(e.target.scrollLeft/(e.target.clientWidth+36)))))}>{children}</div><Controls index={index} count={count} onChange={set}/></div>
}
