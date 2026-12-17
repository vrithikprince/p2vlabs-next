import {Pages} from '../../components/layout/Deck'
import BlogCard from '../../components/blog/BlogCard.jsx'
import VlogCard from '../../components/vlog/VlogCard.jsx'
import { searchPublishedContent } from '../../lib/cms.js'

/**
 * /search?q=… - server-rendered search across published blog + vlog
 * posts. Backs the SearchAction declared in WebSite JSON-LD on the
 * home page, so Google's eventual Sitelinks Searchbox has a real URL
 * to send queries to. Also useful as a direct site feature.
 *
 * `noindex` because search results pages shouldn't enter Google's
 * index (creates duplicate/thin content signals). `follow` so the
 * outbound links to the actual posts still pass authority.
 *
 * `dynamic = 'force-dynamic'` because the response depends entirely
 * on the query string - no caching, no ISR.
 */
export const dynamic = 'force-dynamic'

export async function generateMetadata({ searchParams }) {
  const q = String(searchParams?.q || '').trim().slice(0,100)
  return {
    title: q ? `Search: ${q}` : 'Search',
    description: q
      ? `Results matching "${q}" in the P2V Labs journal and films.`
      : 'Search published essays and films from the P2V Labs team.',
    alternates: { canonical: '/search' },
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage({ searchParams }) {
  const q = String(searchParams?.q || '').trim().slice(0,100)
  const { blogs, vlogs } = await searchPublishedContent(q)
  const total = blogs.length + vlogs.length

  return (
    <div className="shelf"><div className="shelf-head"><h1>Search.</h1>
<form action="/search"><input type="search" aria-label="Search articles and films" placeholder="Articles and films" name="q" defaultValue={q}/><button type="submit">Go ↗</button></form></div>
{total?<Pages wide key={q}>{blogs.map(post=><BlogCard key={post.id} post={post}/>)}{vlogs.map(post=><VlogCard key={post.id} post={post}/>)}</Pages>:<div className="lab-empty"><img src="/growth-lab/search.svg" alt=""/><h2>{q?"No matches yet":"Explore the journal"}</h2><p>{q?"Try a shorter phrase or browse these topics.":"Search articles and films by topic."}</p><nav>{["SEO","AEO","content"].map(term=><a key={term} href={"/search?q="+term}>{term}</a>)}</nav></div>}</div>)}