import LabFeature from '../../components/layout/LabFeature'
import { buildPageMetadata } from '../../lib/seo'
export const metadata=buildPageMetadata({title:'Content Production',description:"From a single product shoot to a month of social content, we plan each piece around where your customers will see it.",path:'/production'})
export default function Page(){
 return <LabFeature art="camera" kicker="P2V Studio" title="Content production engine" intro="From a single product shoot to a month of social content, we plan each piece around where your customers will see it." action="Plan a shoot" source="production" steps={[["Photography","Product details, food and brand photography for listings, websites and campaigns.","/services/photography"],["Video production","Brand films, interviews and product demos, from the first brief to the final cut.","/services/video-production"],["Social content","Turn the footage into platform-specific edits and a publishing calendar.","/services/social-content"],["Selected work","See the photographs and films together.","/reel"]]}/>
}
