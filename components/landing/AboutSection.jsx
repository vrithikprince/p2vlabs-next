import {Deck,Pages} from '../../components/layout/Deck'
import FAQ from './FAQ'
const FOUNDERS = [
  { name: 'Vrithik Prince',                role: 'Founder',     detail: 'Creative direction, cinematography, and visual strategy. The eye behind every frame.' },
  { name: 'Palash Karamchandani',  role: 'Founder' },
  { name: 'Payal Chetwani',         role: 'Co-Founder',  detail: 'Production operations, client relations, and project management. The backbone of every shoot.' },
]

export default function AboutSection(){
 return <Deck art="planet" kicker="About the lab" title="Pixels to Visuals." labels={['Our story','Founders','FAQ']}>
 <div className="copy"><h2>It starts with one pixel.</h2><p>Up close, it’s just a dot. Put enough of them in the right places and you can recognise a face, a product or a whole brand.</p><p>That’s how we think about growth. A search, an answer and a product film can each help someone make a decision. We bring them together for businesses and agency partners from our studio in Ahmedabad.</p><a href="/reel">Explore our work ↗</a></div>
 <Pages per={1}>{FOUNDERS.map(f=><div key={f.name} className="copy profile"><span aria-hidden="true">{f.name.split(" ").map(word=>word[0]).join("")}</span><h3>{f.role}</h3><h2>{f.name}</h2>{f.detail && <p>{f.detail}</p>}<a href="/contact">Contact the team &nearr;</a></div>)}</Pages>
 <FAQ/>
 </Deck>
}