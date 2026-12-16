const $ = selector => document.querySelector(selector)
const items = [
 ['search','SEO',16,28,17,-12,17,24,'Search engine optimisation','We fix technical issues, map searches to pages and help local customers find your business.','Explore SEO','services/seo'],
 ['computer','AEO',51,16,13,5,50,19,'Answer engine optimisation','We turn customer questions into clear, well-sourced answers and track how your brand appears in AI search.','Explore AEO','services/ai-search-visibility'],
 ['growth','Growth',84,26,16,9,83,25,'Online growth','Connect search, landing pages and enquiry tracking so you can see what brings customers in.','See growth plans','packages'],
 ['camera','Production',16,71,19,-9,18,70,'Content production engine','From food photography to brand films and social edits, our team produces the content behind your campaigns.','Watch the reel','reel'],
 ['folder','Our work',48,77,12,7,50,77,'Inside the portfolio','Browse photography, short films and selected projects from the studio.','Open portfolio','reel'],
 ['rocket','Partners',83,70,18,10,82,69,'Agency partnerships','Need extra hands on a client project? Start with a paid SEO pilot with agreed deliverables, approvals and handover.','Scope a pilot','blog/paid-seo-pilot-agency-partner']
]
const modal = $('dialog')
items.forEach(([asset,label,x,y,w,r,mx,my,title,copy,cta,path],i)=>{
 const btn=document.createElement('button')
 btn.className='object'
 btn.style.cssText='--x:'+x+'%;--y:'+y+'%;--w:'+w+'vw;--r:'+r+'deg;--mx:'+mx+'%;--my:'+my+'%;--lag:'+i*55+'ms'
 btn.innerHTML='<img alt="" src="growth-lab/'+asset+'.svg"><span>'+label+' ↗</span>'
 btn.onclick=()=>{
  $('dialog img').src=btn.firstChild.src
  $('dialog h2').textContent=title
  $('dialog p').textContent=copy
  $('dialog a').textContent=cta+' ↗'
  $('dialog a').href='https://p2vlabs.in/'+path
  modal.showModal()
 }
 $('#objects').append(btn)
})
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal && !modal.matches(':hover'))modal.close()}

for(let i=0;i<19;i++){
 const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
 const steam=i>=14
 dot.setAttribute('cx',386+(i*13)%37)
 dot.setAttribute('cy',steam?-1:80-i%7)
 dot.setAttribute('r',1.2+i%4*.65)
 dot.style.cssText='--t:'+(680+i%6*124)+'ms;--delay:-'+i*273+'ms;--dy:'+(steam?-27:-36)+'px'
 $(steam?'#steam':'#foam').append(dot)
}
let tracks=[]
function finish(){
 tracks.forEach(a=>a.cancel())
 tracks=[]
 document.body.classList.remove('playing')
}
function play(){
 finish()
 document.body.classList.add('playing')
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
$('#skip').onclick=finish
$('#replay').onclick=play
document.addEventListener('keydown',event=>{if(event.key==='Escape' && tracks.length)finish()})
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play()
