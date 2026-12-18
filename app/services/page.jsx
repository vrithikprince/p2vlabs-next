import PipAudit from '../../components/landing/PipAudit'
import Link from 'next/link'
import {SITE_URL,buildPageMetadata,breadcrumbsJsonLd} from '../../lib/seo'
import {SERVICES} from '../../lib/services.mjs'
export const revalidate = 3600

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'SEO, AEO & Online Growth Services',
    description:
      'Explore SEO, AI search visibility, website development and automation for business growth. Our Ahmedabad team also produces photography, video and social content.',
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
      <section className="goals">
        <div className="goals-title">
          <h1>What’s your<br/><span>next goal?</span></h1>
        </div>
        <div className="goals-list">
          {[
            ['search','Rank on Google','SEO','/services/seo'],
            ['computer','Show up in AI','Answer engine optimisation','/services/ai-search-visibility'],
            ['camera','Create content','Production','/production']
          ].map(([art,goal,category,url])=>
            <Link className="goal" key={url} href={url}>
              <img src={'/growth-lab/'+art+'.svg'} alt=""/>
              <div><h2>{goal}</h2><small>{category}</small></div>
              <span aria-hidden="true">→</span>
            </Link>)}
          <details className="goal-more">
            <summary>More services</summary>
            <div>{SERVICES.filter(s=>!['seo','ai-search-visibility'].includes(s.slug)).map(s=>
              <Link key={s.slug} href={'/services/'+s.slug}>{s.name} ↗</Link>)}
              <Link href="/agency-partners">Agency partnerships ↗</Link>
              <Link href="/packages">Pricing ↗</Link>
            </div>
          </details>
        </div>
        <div className="goal-footer">
          <PipAudit standalone/>
          <nav aria-label="Next steps"><Link href="/reel">Our work</Link><Link href="/contact">Let’s talk ↗</Link></nav>
        </div>
      </section>
    </>
  )
}
