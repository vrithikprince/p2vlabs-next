import {Deck,Pages} from '../../components/layout/Deck'
import Link from 'next/link'
import {SITE_URL,buildPageMetadata,breadcrumbsJsonLd} from '../../lib/seo'
import {SERVICES} from '../../lib/services.mjs'
export const revalidate = 3600

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'Services - Content, Websites & Search Visibility',
    description:
      'What P2V Labs does, in Ahmedabad and across India: video production, product and food photography, social content, website development, SEO, AI search visibility and GenAI automation.',
    path: '/services',
  })
}

export default function ServicesPage() {
  const crumbs = breadcrumbsJsonLd([{ name: 'Home', path: '/' }, { name: 'Services' }])

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'P2V Labs services',
    itemListElement: SERVICES.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.name,
      url: `${SITE_URL}/services/${s.slug}`,
    })),
  }

  return (
    <>
       <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
 <Deck title="How we help." art="growth" kicker="Services" subtitle="Start with how people find you. Then give them a reason to choose you." labels={['Growth','Production']} action="Explore pricing" href="/packages">
 {[[4,5,3,6],[0,1,2]].map((group,i)=><div key={i} className="rows">{group.map((id,n)=>{
 const s=SERVICES[id]
 return <Link key={id} href={'/services/'+s.slug}><small>0{n+1}</small><div><h2>{s.name} ↗</h2><p>{['Brand films, demos and interviews','Product, food and campaign shoots','Reels, carousels and publishing plans','Fast sites built for search and enquiries','Help customers find you on Google','Make your expertise clear to AI search tools','Simplify repetitive work for your team'][id]}</p></div></Link>
 })}<Link className="under" href={i?'/production':'/agency-partners'}>{i?'Content production engine':'Agency partnerships'} ↗</Link></div>)}
 </Deck></>)
}