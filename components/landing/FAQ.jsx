'use client'
import { Pages } from '../layout/Deck'
import {
  MONTHLY_PLANS, SEARCH_PACKAGES, PROJECT_PACKAGES,
  inr, minPriceOf, planByCategory,
} from '../../lib/pricing.mjs'

const questions = [
  {
    q: 'What does P2V stand for?',
    a: 'P2V stands for Pixels to Visuals - the journey every brand takes with us, from raw pixels captured on set to finished visuals that build recognition and drive results. The name reflects how we think about content: every frame has a purpose, every visual has a destination. P2V Labs is based in Ahmedabad and works with brands across Gujarat and India.',
  },
  {
    q: 'What does P2V Labs do?',
    a: 'P2V Labs is an SEO, AEO and online growth agency in Ahmedabad. We build websites, improve local and organic search visibility, and produce the content that visitors find on those pages.',
  },
  {
    q: 'Where are you based, and do you travel for shoots?',
    a: 'We’re based in Ahmedabad and work across Gujarat as our home turf. For brand films, founder narratives, and pan-India campaigns, we travel - Mumbai, Bangalore, Delhi, and destination shoots have all happened. Travel and accommodation are quoted separately so you only pay for what the shoot actually needs.',
  },
  {
    q: 'How much does a video or photography shoot cost?',
    a: `Project pricing starts at ${inr(minPriceOf(PROJECT_PACKAGES))} for a single brand reel or a half-day food photography session, ${inr(PROJECT_PACKAGES[2].price)} for a brand film, and ${inr(minPriceOf(MONTHLY_PLANS))} a month for our entry-tier content plan (Plan A). Final quotes scale with scope, deliverables, and shoot complexity - full breakdown lives on our packages page.`,
  },
  {
    q: 'How long does a project take from brief to delivery?',
    a: 'Reels and photography projects deliver in 5-7 working days from the shoot date. Brand films take 2-3 weeks depending on script complexity and post-production. Monthly plans run on a fixed cadence - one production day per cycle with deliverables rolling out across the month.',
  },
  {
    q: 'Do you work with restaurants and food brands?',
    a: 'Yes - food and restaurant work is one of our core areas. Our founders come from a Surat studio that shot 150+ restaurants and cafés, and that experience is why the workflow, lighting and turnaround here are built around that pace. It isn’t all we do: the same production and search work runs for retail, automotive, D2C product brands and founder-led personal brands.',
  },
  {
    q: 'What’s included in a monthly content plan?',
    a: `Plans run a three-tier ladder. Plan A (${inr(planByCategory('Plan A').price)}/mo) covers 9 photos + 3 reels a month plus daily community management. Plan B (${inr(planByCategory('Plan B').price)}/mo) adds Google Business Profile management, marketplace profile optimisation, and review responses. Plan C (${inr(planByCategory('Plan C').price)}/mo) layers strategy, content calendar, analytics, 4+ reels, priority turnaround, and a private client portal at clients.p2vlabs.in for approvals and asset downloads.`,
  },
  /* Added with the search/build offering. "How much does a website cost in
     Ahmedabad" and "how do I get my business into ChatGPT answers" are the
     exact queries this studio wants to be the answer to, and until the
     packages page carried those services there was nothing to answer with. */
  {
    q: 'How much does a website with SEO cost?',
    a: `A website build with technical SEO and AEO starts at ${inr(SEARCH_PACKAGES[0].price)}. That covers service pages mapped to real search demand, schema and entity markup so AI answer engines can cite you, Google Business Profile setup, and analytics handover. Ongoing search and AI visibility work runs from ${inr(SEARCH_PACKAGES[1].price)} a month.`,
  },
  {
    q: 'Can you get my business recommended by ChatGPT and AI search?',
    a: 'No agency can guarantee an AI recommendation. We make your services easier to understand, answer the questions buyers ask and check whether AI tools cite your pages for those questions.',
  },
]

const FAQS = [questions[1], ...questions.slice(7), questions[0], ...questions.slice(2,7)]


const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function FAQ(){
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqJsonLd)}}/>
    <Pages per={1}>{FAQS.map(({q,a})=><div key={q} className="copy"><h2>{q}</h2><p>{a}</p></div>)}</Pages>
  </>
}
