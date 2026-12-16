import Journal from '../../components/blog/Journal'
import DroppingSoon from '../../components/blog/DroppingSoon.jsx'
import { getPublishedBlogPosts } from '../../lib/cms.js'
import { breadcrumbsJsonLd, buildPageMetadata } from '../../lib/seo.js'

/* BreadcrumbList - even on the index page, gives Google the trail so
   the SERP can render "p2vlabs.in › Journal" instead of the raw URL. */
const breadcrumbs = breadcrumbsJsonLd([
  { name: 'Home',    path: '/' },
  { name: 'Journal', path: '/blog' },
])

/**
 * /blog - index of published blog posts. ISR every 60s so freshly-
 * published posts appear on the public site within ~1 minute of the
 * founder hitting Publish in the CMS, without paying the server-render
 * cost on every request.
 */
export const revalidate = 60

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'AEO, SEO & Creative Business Guides - The Journal',
    description:
      'Practical AEO, SEO, website and content guides for Indian and international businesses, from the Ahmedabad-based P2V Labs studio.',
    path: '/blog',
  })
}

export default async function BlogIndex() {
  const posts = await getPublishedBlogPosts()

  if (!posts.length) {
    return (
      <div className="shelf">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
        />
        <DroppingSoon kind="blog" />
      </div>
    )
  }

  return (
    <div className="shelf">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <Journal posts={posts}/>
    </div>
  )
}
