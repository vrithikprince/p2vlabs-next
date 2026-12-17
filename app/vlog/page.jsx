import {Pages} from '../../components/layout/Deck'
import VlogCard from '../../components/vlog/VlogCard.jsx'
import ReelClient from '../../components/reel/ReelClient'
import {loadReelItems} from '../../lib/reel'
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
    title: 'Studio Films & Brand Videos',
    description:
      'Watch selected brand films, product videos and social reels from the P2V Labs production team.',
    path: '/vlog',
  })
}

export default async function VlogIndex() {
  const posts = await getPublishedVlogPosts()

  if (!posts.length) {
    const {videos}=await loadReelItems()
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
        />
        <ReelClient films videoItems={videos} photoItems={[]} />
      </>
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
