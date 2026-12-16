import LabFeature from '../../components/layout/LabFeature'
import { buildPageMetadata } from '../../lib/seo'
export const metadata=buildPageMetadata({title:'White-label SEO & Agency Partnerships',description:"Keep the client relationship with your agency. Bring us in for white-label SEO, AI visibility and production, starting with a small paid pilot.",path:'/agency-partners'})
export default function Page(){
 return <LabFeature art="rocket" kicker="Agency partnerships" title="Your agency. Our team." intro="Keep the client relationship with your agency. Bring us in for white-label SEO, AI visibility and production, starting with a small paid pilot." action="Discuss a pilot" source="agency-partners" steps={[["Pick the brief","Start with three commercial pages. Agree on access, client communication and who signs off.","/services/seo"],["Review the work","Check the proposed edits, supporting sources and publishing checklist before anything goes live.","/services/ai-search-visibility"],["Agree on delivery","Set the reporting cadence and decide whether a monthly partnership fits your team.","/blog"]]}/>
}
