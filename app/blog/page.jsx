import Journal from '../../components/blog/Journal'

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
    title: 'SEO, AEO & Online Growth Guides',
    description:
      'Practical AEO, SEO, website and content guides for Indian and international businesses, from the P2V Labs team in Ahmedabad.',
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
        <div className="lab-empty"><img src="/growth-lab/folder.svg" alt=""/><h1>Field notes.</h1><p>Articles are currently unavailable.</p><a href="/services">Explore services &nearr;</a></div>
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
