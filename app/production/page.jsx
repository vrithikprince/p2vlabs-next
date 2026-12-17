import LabFeature from '../../components/layout/LabFeature'
import { buildPageMetadata } from '../../lib/seo'
export const metadata=buildPageMetadata({title:'Content Production',description:"From a single product shoot to a month of social content, we plan each piece around where your customers will see it.",path:'/production'})
import {loadReelItems} from '../../lib/reel'
export const revalidate = 3600
export default async function Page(){
 const {videos,photos}=await loadReelItems()
 const examples=[
   ...videos.filter(v=>v.thumbnailUrl).slice(0,1).map(v=>({src:v.thumbnailUrl,title:v.title,href:'/vlog'})),
   ...photos.filter(p=>p.imageUrl).slice(0,1).map(p=>({src:p.imageUrl,title:p.title,href:'/reel'}))
 ]
 return <LabFeature examples={examples} art="camera" kicker="P2V Studio" title="Content production engine" intro="From a single product shoot to a month of social content, we plan each piece around where your customers will see it." action="Plan a shoot" source="production" steps={[["Photography","Product details, food and brand photography for listings, websites and campaigns.","/services/photography"],["Video production","Brand films, interviews and product demos, from the first brief to the final cut.","/services/video-production"],["Social content","Turn the footage into platform-specific edits and a publishing calendar.","/services/social-content"],["Selected work","See the photographs and films together.","/reel"]]}/>
}
