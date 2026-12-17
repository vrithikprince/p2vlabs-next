import {Deck,Pages} from '../../components/layout/Deck'
import FAQ from './FAQ'
const FOUNDERS = [
  { name: 'Vrithik Prince', art: 'camera',                role: 'Founder',     detail: 'The eye behind every frame (of business as well 😜)' },
  { name: 'Palash Karamchandani',  role: 'Founder', detail: 'The one who excels at managing clients.', sticker: true },
  { name: 'Payal Chetwani', art: 'computer',         role: 'Co-Founder',  detail: 'Production operations, management, and the backbone of our business!' },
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
       {f.sticker ? (
           <div className="profile-sticker">
             <img src="/growth-lab/aman-gupta.webp" alt="Aman Gupta with his arms raised" width="512" height="242" />
             <img src="/growth-lab/hum-bhi-kar-lenge.svg" alt="Hum Bhi Kar Lenge!" width="316" height="138" />
           </div>
       ) : (
         <img className="profile-icon" src={`/growth-lab/${f.art}.svg`} alt="" />
       )}
       <h2>{f.name}</h2>
       <p>{f.detail}</p>
     </div>
   ))}
 </Pages>
 <FAQ/>
 </Deck>
}