import {Deck,Pages} from '../../components/layout/Deck'
import { SITE_URL, buildPageMetadata } from '../../lib/seo.js'
import {
  MONTHLY_PLANS, SEARCH_PACKAGES, PROJECT_PACKAGES,
  waLink, priceLabel, inr, minPriceOf,
} from '../../lib/pricing.mjs'

/**
 * /packages - pricing page. SSG, no revalidation (pricing changes are deploys).
 *
 * Structure:
 *   1. Hero intro (eyebrow + headline + framing copy)
 *   2. Monthly plans (Plan A / B / C - bundled content + reputation tiers)
 *   3. Search & AI visibility (website build, search retainer, GenAI workflows)
 *   4. Project-based packages (Food Photography, Brand Reel, Brand Film)
 *   5. Plan C portal differentiator (editorial mockup)
 *   6. Process - three-step "how we work"
 *   7. Dark ink CTA section ("Not sure which fits?")
 *
 * All figures come from lib/pricing.mjs - see the note there on why the data
 * is not defined in this file any more.
 *
 * Amp design system: white canvas painted on the page wrapper (the global
 * body ground is not the amp ground), IBM Plex Sans throughout, hairline
 * cards. Accents are rare and each one is spoken for exactly once:
 *   navy       the Plan C thread (featured tier card + the portal section
 *              that justifies it)
 *   violet     the search & AI visibility section, matching the homepage
 *              proof chips that promise it - same claim, same colour
 *   periwinkle the process numerals
 * Nothing else may take a colour. Cards stay monochrome by default, and
 * that contrast IS the hierarchy signal - spend an accent anywhere else
 * and the featured tier stops reading as featured.
 *
 * Each package CTA opens WhatsApp with a *package-specific* prefilled
 * message - qualifies the inbound so the conversation starts on the
 * right package instead of "what are your prices?".
 *
 * Service + Offer JSON-LD on the page so Google can pick up pricing in
 * rich results / knowledge graph. priceSpecification uses minPrice
 * (correct for "starting from") rather than a fixed price.
 */
export const revalidate = false

const PROCESS = [
  { n: '01', title: 'Brief',   detail: 'A short call (or WhatsApp) to align on scope, deliverables, and timelines.' },
  { n: '02', title: 'Shoot',   detail: 'Production day at your venue - set up, capture, on-the-spot review. Tight, fast, deliberate.' },
  { n: '03', title: 'Deliver', detail: 'Edited files in 5-7 working days. Two rounds of revisions within the scope.' },
]

export async function generateMetadata() {
  /* buildPageMetadata rather than a literal: a page-level `openGraph` block
     REPLACES the root layout's entire openGraph object, so declaring a
     partial one here shipped the commercial page with no share card at all.
     The helper spreads the defaults. */
  return buildPageMetadata({
    title: 'Packages & Pricing - P2V Labs Ahmedabad',
    /* Figures interpolated from lib/pricing.mjs rather than typed out, so the
       search snippet can never quote a price the page no longer charges.
       Concrete numbers here are deliberate: they are what AI answers repeat
       back when someone asks what an agency in Ahmedabad costs. */
    description:
      `Transparent starting prices from P2V Labs, Ahmedabad. Monthly content plans from ${inr(minPriceOf(MONTHLY_PLANS))}, ` +
      `website builds with SEO and AEO from ${inr(SEARCH_PACKAGES[0].price)}, search and AI visibility retainers from ${inr(SEARCH_PACKAGES[1].price)}, ` +
      `and one-off shoots from ${inr(minPriceOf(PROJECT_PACKAGES))}.`,
    path: '/packages',
  })
}

/* Service + Offer JSON-LD so Google can surface starting prices in
   rich results. minPrice signals "starting from" - using `price` alone
   would imply a fixed cost.

   Scoped-per-project entries (price === null) are filtered out rather than
   emitted with a null minPrice, which would be invalid structured data and
   risks Google discarding the whole Offer. */
const buildOffersJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [...MONTHLY_PLANS, ...SEARCH_PACKAGES, ...PROJECT_PACKAGES]
    .filter((p) => p.price !== null)
    .map((p) => ({
      '@type': 'Service',
      name: p.title,
      serviceType: p.category,
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: { '@type': 'City', name: 'Ahmedabad' },
      offers: {
        '@type': 'Offer',
        url: `${SITE_URL}/packages`,
        priceCurrency: 'INR',
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: p.price,
          priceCurrency: 'INR',
        },
      },
    })),
})

/* `featured` is purely a styling flag - the recommended tier gets the
   plan ladder's accent (navy hairline, navy figures, elevation) and every
   other card stays flat monochrome. Colour is doing the ranking here, so
   only ever one card in a grid may be featured. Navy is the ladder's
   accent only; the process section below carries its own (periwinkle). */

export default function PackagesPage(){
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(buildOffersJsonLd())}}/>
 <Deck kicker="Pricing" title="Pick a plan." art="star" labels={['Search','Monthly','Projects','Process']}>
 { [SEARCH_PACKAGES,MONTHLY_PLANS,PROJECT_PACKAGES].map((plans,i)=><Pages key={i} per={1}>{plans.map(pkg=>
 <div className="copy" key={pkg.title}><h3>{pkg.category}</h3><h2>{pkg.title}</h2><p>{pkg.blurb}</p>
 <strong>{pkg.price===null?'Custom quote':inr(pkg.price)} {pkg.cadence}</strong>
 <details className="inclusions"><summary>What’s included</summary><ul>{pkg.bullets.map(b=><li key={b}>{b}</li>)}</ul></details><p>Best for {pkg.bestFor}</p>
 <a href={waLink(pkg.wa)}>Discuss this package ↗</a></div>)}</Pages>)}
 <div className="copy">{PROCESS.map(s=><div key={s.n}><h3>{s.n} · {s.title}</h3><p>{s.detail}</p></div>)}</div>
 </Deck></>
}