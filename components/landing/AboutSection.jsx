import FounderPortrait from './FounderPortrait'
import {Deck,Pages} from '../../components/layout/Deck'
import FAQ from './FAQ'
const FOUNDERS = [
  { name: 'Payal Chetwani', id: 'payal',         role: 'Co-Founder',  detail: 'Production operations, management, and the backbone of our business!' },
  { name: 'Palash Karamchandani',  role: 'Founder', detail: 'The one who excels at managing clients.', id: 'palash' },
  { name: 'Vrithik Prince', id: 'vrithik',                role: 'Founder',     detail: 'The eye behind every frame (of business as well 😜)' },
]

export default function AboutSection(){
 return <Deck art="planet" kicker="About the lab" title="Pixels to Visuals." labels={['Our story','Founders','FAQ']}>
 <div className="copy"><h2>It starts with one pixel.</h2><p>Up close, it’s just a dot. Put enough of them in the right places and you can recognise a face, a product or a whole brand.</p><p>That’s how we think about growth. A search, an answer and a product film can each help someone make a decision. We bring them together for businesses and agency partners from our studio in Ahmedabad.</p><a href="/reel">Explore our work ↗</a></div>
 <Pages per={1}>
   {FOUNDERS.map(f => (
     <div key={f.name} className="copy profile">
       <div className="profile-art">
         <span aria-hidden="true">{f.name.split(' ').map(word => word[0]).join('')}</span>
         <h3>{f.role}</h3>
       </div>
       <FounderPortrait id={f.id} name={f.name}/>
       <h2>{f.name}</h2>
       <p>{f.detail}</p>
     </div>
   ))}
 </Pages>
 <FAQ/>
 </Deck>
}