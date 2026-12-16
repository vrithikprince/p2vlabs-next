import {Pages} from '../../components/layout/Deck'
import VlogCard from '../../components/vlog/VlogCard.jsx'
import DroppingSoon from '../../components/blog/DroppingSoon.jsx'
import { getPublishedVlogPosts } from '../../lib/cms.js'
import { breadcrumbsJsonLd, buildPageMetadata } from '../../lib/seo.js'

const breadcrumbs = breadcrumbsJsonLd([
  { name: 'Home',  path: '/' },
  { name: 'Films', path: '/vlog' },
])

/** /vlog - index of published vlogs. ISR every 60s. */
export const revalidate = 60

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'The Reel Diary',
    description:
      'Behind-the-scenes films, director cuts, and founder commentary from P2V Labs.',
    path: '/vlog',
  })
}

export default async function VlogIndex() {
  const posts = await getPublishedVlogPosts()

  if (!posts.length) {
    return (
      <div className="shelf">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
        />
        <DroppingSoon kind="vlog" />
      </div>
    )
  }

  return (
    <div className="shelf">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <div className="shelf-head"><h1>Studio films.</h1><a href="/search">Search ↗</a></div>
<Pages wide>{posts.map(post=><VlogCard key={post.id} post={post}/>)}</Pages></div>)}
