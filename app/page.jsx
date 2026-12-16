import GrowthDesk from '../components/landing/GrowthDesk'
import { websiteJsonLd } from '../lib/seo.js'
export const revalidate=3600
const websiteData=websiteJsonLd({withSearch:true})
export default function HomePage(){return <>
<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(websiteData)}}/>
<GrowthDesk/>
</>}