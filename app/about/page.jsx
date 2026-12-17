import AboutSection from '../../components/landing/AboutSection.jsx'
import { buildPageMetadata } from '../../lib/seo.js'

/** /about - SSG. Only rebuilds on deploy. */
export const revalidate = false

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'About our growth agency',
    description:
      'Meet Vrithik Prince, Palash Karamchandani and Payal Chetwani, founders of P2V Labs, an SEO, AEO and online growth agency in Ahmedabad.',
    path: '/about',
  })
}

export default function AboutPage() {
  return (
    <div className="pt-16">
      <AboutSection />
    </div>
  )
}
