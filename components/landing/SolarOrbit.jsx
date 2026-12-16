'use client'
import {useEffect,useState} from 'react'

// Sources: https://science.nasa.gov/{planet}/facts/
const worlds=[
 ['Mercury','A whole year here lasts just 88 Earth days.',.76],
 ['Venus','Its thick atmosphere traps enough heat to make it hotter than Mercury.',.92],
 ['Earth','Oceans cover about 71% of our planet’s surface.',1],
 ['Mars','Rust in the dust gives Mars its red colour.',.86],
 ['Jupiter','The biggest planet spins once in just under 10 hours.',1.17],
 ['Saturn','Even with all that mass, Saturn’s average density is lower than water’s.',1.4],
 ['Uranus','It spins almost on its side, as if it were rolling around the Sun.',1.1],
 ['Neptune','The fastest planetary winds in our solar system blow here.',.95]
]

export default function SolarOrbit(){
 const [hover,setHover]=useState(null)
 const [pinned,setPin]=useState(null)
 const [paused,pause]=useState(false)
 const active=hover??pinned
 useEffect(()=>{
  function clear(e){
   if(e.type==='keydown'&&e.key!=='Escape')return
   if(e.type==='pointerdown'&&e.target.closest('.world'))return
   setHover(null);setPin(null)
  }
  document.addEventListener('keydown',clear)
  document.addEventListener('pointerdown',clear)
  return ()=>{document.removeEventListener('keydown',clear);document.removeEventListener('pointerdown',clear)}
 },[])
 return <div className="solar" role="group" aria-label="Explore the solar system">
 <div className="orbit second system" data-paused={paused||active!==null}>
 {worlds.map(([name,fact,scale],i)=>
  <button type="button" className="world" key={name} aria-label={name} aria-pressed={pinned===i}
   aria-describedby={active===i?'world-fact':undefined}
   style={{'--phase':(-i*15-6)+'s','--size':scale}}
   onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(i)}}
   onPointerLeave={()=>setHover(null)}
   onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setHover(i)}}
   onBlur={()=>{setHover(null);setPin(null)}}
   onClick={()=>setPin(pinned===i?null:i)}>
   <img src={'/growth-lab/'+name.toLowerCase()+'.svg'} alt="" draggable="false"/>
  </button>)}
 </div>
 <div className="orbit-controls"><button id="replay" aria-label="Replay intro">↻ Replay intro</button><button type="button" className="orbit-toggle" title={paused?'Resume orbit':'Pause orbit'} aria-label={paused?'Resume orbit':'Pause orbit'} aria-pressed={paused} onClick={()=>pause(!paused)}>
 <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={paused?"M3 1L15 8L3 15Z":"M3 2H7V14H3ZM9 2H13V14H9Z"}/></svg></button></div>
 {active!==null&&<div id="world-fact" role="tooltip" className="fact-card">
 <img src={'/growth-lab/'+worlds[active][0].toLowerCase()+'.svg'} alt=""/>
 <div><strong>{worlds[active][0]}</strong><p>{worlds[active][1]}</p></div></div>}
 </div>
}
