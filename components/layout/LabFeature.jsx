import Link from 'next/link'
import {Deck} from './Deck'
export default function LabFeature({art,kicker,title,intro,steps,action,source,examples=[]}){
 return <Deck art={art} kicker={kicker} title={title} subtitle={intro} action={action} href={'/contact?source='+source} labels={examples.length?['Overview','Selected work']:['Overview']}>
 <div className="rows">{steps.map(([name,body,path],i)=><Link key={name} href={path}><small>0{i+1}</small><div><h2>{name} ↗</h2><p>{body}</p></div></Link>)}</div>
 {examples.length>0 && <div className="work-samples">
   {examples.map(example=><Link href={example.href} key={example.href}>
     <img loading="lazy" src={example.src} alt="" />
     <strong>{example.title} &nearr;</strong>
   </Link>)}
 </div>}
 </Deck>
}
