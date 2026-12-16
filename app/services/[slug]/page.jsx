import {Deck,Pages} from '../../../components/layout/Deck'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SITE_URL, buildPageMetadata, breadcrumbsJsonLd } from '../../../lib/seo.js'
import { SERVICES, serviceBySlug, ACCENT } from '../../../lib/services.mjs'
import { waLink, inr } from '../../../lib/pricing.mjs'

/**
 * /services/[slug] - one page per query cluster.
 *
 * Built from the homepage's vocabulary so the site speaks one language: the
 * drawn service mark at real size, the index numeral as a ghost behind the
 * masthead, hairline rules doing the structure, numbered ruled rows instead
 * of bulleted arrows, and the price stated as a line of type rather than
 * boxed in a widget.
 *
 * Each page is tinted by its own accent - the wash behind the masthead, the
 * rule on the answer, the glow under the price - all driven from the one
 * `rgb` triple on ACCENT. Seven pages that differ by a single variable stay
 * a system; seven pages with hand-picked colours become seven pages.
 *
 * Unchanged on purpose: every piece of schema, the copy, and the URLs. The
 * `answer` field is still the first paragraph AND the meta description,
 * still written self-contained so a model can lift it whole.
 */
export const revalidate = 3600
export const dynamicParams = false

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }) {
  const s = serviceBySlug(params.slug)
  if (!s) return { title: 'Not found', robots: { index: false, follow: false } }
  return buildPageMetadata({
    title: `${s.name} in Ahmedabad`,
    description: s.answer,
    path: `/services/${s.slug}`,
  })
}

export default function ServicePage({ params }) {
  const s = serviceBySlug(params.slug)
  if (!s) notFound()

  const a = ACCENT[s.accent]
  const art = ({seo:'search','ai-search-visibility':'computer','genai-automation':'rocket','website-development':'growth','social-content':'folder'})[s.slug] || 'camera'
  const url = `${SITE_URL}/services/${s.slug}`

  const crumbs = breadcrumbsJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: s.name },
  ])

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: s.name,
    serviceType: s.name,
    description: s.answer,
    url,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: [
      { '@type': 'City', name: 'Ahmedabad' },
      { '@type': 'State', name: 'Gujarat' },
      { '@type': 'Country', name: 'India' },
    ],
    ...(s.priceFrom !== null && {
      offers: {
        '@type': 'Offer',
        url: `${SITE_URL}/packages`,
        priceCurrency: 'INR',
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: s.priceFrom,
          priceCurrency: 'INR',
        },
      },
    }),
  }

  const faqLd = s.faqs?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: s.faqs.map(({ q, a: ans }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: ans },
        })),
      }
    : null

  const related = (s.related ?? []).map(serviceBySlug).filter(Boolean)

return <>
       <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
 <Deck kicker={s.kicker} title={s.h1} art={art} href={'/contact?source='+s.slug} labels={['Overview','Scope','Pricing','FAQ']}>
 <div className="copy"><h2>What we do</h2><p>{s.answer}</p><h3>Best for</h3><p>{s.bestFor}</p><Link href="/services">← All services</Link></div>
 <div className="copy"><h2>What’s included</h2><ul>{s.includes.map(item=><li key={item}>{item}</li>)}</ul></div>
 <div className="copy"><h2>{s.priceFrom===null?'Scoped per project':'From '+inr(s.priceFrom)}</h2><p>{s.priceNote}</p><a href={waLink('Hi P2V Labs, I’d like to discuss '+s.name)}>Discuss on WhatsApp ↗</a><h3>Related services</h3>{related.map(r=><Link key={r.slug} href={'/services/'+r.slug}>{r.name} ↗</Link>)}</div>
 <div className="questions">{s.faqs.map(({q,a})=><details key={q} name="answers"><summary>{q}</summary><p>{a}</p></details>)}</div>
 </Deck></>
}