import LeadCapture from '../../components/landing/LeadCapture'
import {Deck,Pages} from '../../components/layout/Deck'
import LeadForm from '../../components/ui/LeadForm.jsx'
import { buildPageMetadata } from '../../lib/seo.js'

/** /contact - SSG. Only rebuilds on deploy. */
export const revalidate = false

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'Contact P2V Labs',
    description:
      'Get in touch with P2V Labs - a content and search visibility studio in Ahmedabad. Send a project brief, WhatsApp us, or drop an email. We reply within 24 hours.',
    path: '/contact',
  })
}

export default function ContactPage() {
  return (
    <Deck title="What are we building?" kicker="Contact" subtitle="Send a project brief or request a callback." art="rocket" action="Email us" href="mailto:hello@p2vlabs.in" labels={['Brief','Callback']}>
 <LeadForm source="contact-page"/><LeadCapture/>
 </Deck>)}
