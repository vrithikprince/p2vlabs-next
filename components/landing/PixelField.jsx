'use client'
import {useEffect,useRef} from 'react'
export default function PixelField(){
 const ref=useRef()
 useEffect(()=>{
  const c=ref.current,ctx=c.getContext('2d'),desk=c.parentElement
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let w,h,frame,burst
  const pixels=[]
  for(let y=0;y<23;y++)for(let x=-11;x<=11;x++){
   const edge=y<2?4:y<9?3:3+(y-9)*.55
   if(Math.abs(x)<=edge&&(y<2||y>14+Math.sin(x*.45)||Math.abs(x)>edge-1.4))
    pixels.push([x,y-11,Math.random(),Math.random()])
  }
  function size(){
   w=c.clientWidth;h=c.clientHeight
   const d=Math.min(2,devicePixelRatio)
   c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  }
  function draw(t){
   const night=document.documentElement.dataset.light==="night"
   ctx.clearRect(0,0,w,h)
   const age=t-burst
   if(age<1750){
    frame=requestAnimationFrame(draw)
    const unit=Math.min(w*.011,h*.017),p=Math.min(1,age/560,(1750-age)/480)
    for(const [x,y,a,b] of pixels){
     ctx.globalAlpha=p
     ctx.fillStyle=y>4?(night?'#ceff35':'#2346ff'):night?'#fff':'#12152b'
     ctx.fillRect(w/2+x*unit+(a-.5)*w*(1-p)**2,h*.46+y*unit+(b-.5)*h*(1-p)**2,unit*.86,unit*.86)
    }
   }else desk.classList.remove('mixing')
   ctx.globalAlpha=1
  }
  function move(e){
   if(reduced.matches)return
   const mx=e.clientX,my=e.clientY
   desk.style.setProperty('--dx',((mx/w-.5)*22)+'px')
   desk.style.setProperty('--dy',((my/h-.5)*18)+'px')
  }
  function mix(){if(!reduced.matches){cancelAnimationFrame(frame);burst=performance.now();frame=requestAnimationFrame(draw);desk.classList.add('mixing')}}
  const mark=desk.querySelector('#mix')
  mark.addEventListener('click',mix)
  size()
  window.addEventListener('resize',size);desk.addEventListener('pointermove',move)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',size);desk.removeEventListener('pointermove',move);mark.removeEventListener('click',mix)}
 },[])
 return <canvas ref={ref} aria-hidden="true"/>
}
