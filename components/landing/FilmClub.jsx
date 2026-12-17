'use client'

import {useRef,useState} from 'react'

const scenes=[
  {id:'payal',title:'Payal Chetwani',line:'Lights. Camera. Schedule!',quote:'Mere paas dates hain. Shoot ki, delivery ki, sabki!',box:'382 469 318 318',
   outline:'M380 797L380 781L370 758H421Q418 733 438 727L427 708L432 705L445 728L452 725Q453 706 445 687L457 637L470 591L462 563L460 546L456 531L458 514L453 513L455 496L478 497Q513 472 545 512L566 554L582 595Q625 601 624 655L591 662L589 690L599 693L567 793Z'},
  {id:'palash',title:'Palash Karamchandani',line:'Hum bhi kar lenge!',quote:'Client bole kal chahiye. Dil bole aaj hi kar lenge!',box:'226 477 342 342',
   outline:'M220 829L230 789L253 785Q234 759 273 731L263 707L269 704L281 724L294 694Q323 679 336 636Q352 608 383 600L373 579L370 556Q348 528 384 502Q405 484 444 504Q461 514 455 558Q470 554 452 586L476 599Q505 591 528 622Q542 648 534 682L532 727L541 789L569 790V830Z M304 790L322 764L335 729L364 701L379 763L391 772L340 786Z'},
  {id:'vrithik',title:'Vrithik Prince',line:'Ek aur take!',quote:'Picture toh perfect hai, dost. Bas ek aur angle se dekhte hain.',box:'219 328 356 356',
   outline:'M263 695L315 680L348 687Q356 629 346 610Q349 574 368 531L364 515L375 503Q355 507 335 476L329 474L333 461L324 454L326 441L317 416L298 422Q291 396 331 369Q375 336 407 373Q426 391 419 441L431 470L446 465L451 484Q518 522 515 559L510 693Z'},
  {id:'food',title:'Breakfast club',line:'Pehle pet pooja',quote:'Brief baad mein. Pehle batao, yeh last vada kiska hai?',alt:'A cafe table filled with breakfast plates and coffee'},
  {id:'pizza',title:'Pizza break',line:'Slice abhi baaki hai!',quote:'Dosti apni jagah. Last slice apni jagah.',alt:'A slice being lifted from a vegetable pizza'},
  {id:'taj',title:'Taj Mahal',line:'Waah, Taj!',quote:'Pyaar kiya toh kya darna? Bas frame mein koi mat aana.',alt:'Taj Mahal and its reflection in the pool'}
]

function Still({scene:s,index}){
 const url='/growth-lab/cast/'+s.id+'.webp'
 return <span className={'still '+s.id}>
   {s.box ? <svg viewBox={s.box} aria-hidden="true" style={{backgroundPosition:(index*50)+'% center'}}>
     <defs><clipPath id={'cut-'+s.id}><path d={s.outline} clipRule="evenodd"/></clipPath></defs>
     <path d={s.outline} stroke="white" strokeWidth="10" strokeLinejoin="round" fill="none"/>
     <image href={url} width="768" height="1024" clipPath={'url(#cut-'+s.id+')'}/>
   </svg> : <img src={url} alt={s.alt} draggable="false"/>}
   <span>{s.line}</span>
 </span>
}

export default function FilmClub(){
 const modal=useRef(null),start=useRef(null)
 const [index,setIndex]=useState(0)
 const scene=scenes[index]
 const step=delta=>setIndex(i=>(i+delta+scenes.length)%scenes.length)
 return <>
   {scenes.map((s,i)=><button key={s.id} type="button" className={'film-shot shot-'+s.id}
     aria-label={s.title+' - '+s.line} aria-haspopup="dialog"
     onClick={()=>{setIndex(i);modal.current.showModal()}}>
     <Still scene={s} index={i}/>
   </button>)}
   <dialog ref={modal} className="film-club" aria-labelledby="scene-title"
     onClick={e=>{if(e.target===modal.current)modal.current.close()}}
     onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
     <div onTouchStart={e=>{start.current=e.touches[0].clientX}}
       onTouchEnd={e=>{const delta=e.changedTouches[0].clientX-start.current;if(Math.abs(delta)>45)step(delta<0?1:-1)}}>
       <button type="button" className="film-close" aria-label="Close gallery" onClick={()=>modal.current.close()}>&times;</button>
       <div aria-live="polite" key={scene.id}>
         <small>P2V PICTURES &nbsp; / &nbsp; {scene.box?'THE CAST':'INTERVAL'}</small>
         <img className="film-photo" src={'/growth-lab/cast/'+scene.id+'.webp'} alt={scene.alt||scene.title}/>
         <h2 id="scene-title">{scene.title}</h2>
         <p>{scene.quote}</p>
       </div>
       <div className="film-nav"><button type="button" aria-label="Previous scene" onClick={()=>step(-1)}>&larr;</button>
       <b>0{index+1} / 06</b><button type="button" aria-label="Next scene" onClick={()=>step(1)}>&rarr;</button></div>
     </div>
   </dialog>
 </>
}
