import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { SERVICES } from '../lib/services.mjs'

const origin = 'https://p2vlabs.in'
const assetRoot = '/editorial/agency-partnerships'
const articles = JSON.parse(await fs.readFile(new URL('../content/agency-partnerships/articles.json', import.meta.url), 'utf8'))
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const now = new Date().toISOString()
const coverDescriptions = {
  "white-label-seo-delivery": "Two people reviewing printed layouts at a shared studio table",
  "paid-seo-pilot-agency-partner": "Printed webpage layouts and a stopwatch on a worktable",
  "proof-before-pitch-agency-shortlist": "A magnifying glass over a portfolio of printed layouts",
  "aeo-scope-for-b2b-buyers": "Question cards arranged beside a laptop",
  "customer-interviews-to-commercial-pages": "A tabletop microphone and interview notes beside a printed page",
  "organic-lead-report-for-agency-clients": "A hand examining a chart clipped to a board",
  "website-relaunch-seo-handoff": "Printed website wireframes and cards arranged on a desk",
  "remote-video-post-production-workflow": "Camera and shot notes on a video editing desk",
  "agency-onboarding-access-and-approvals": "A day planner, a keycard and a checklist",
  "white-label-vs-direct-agency-delivery": "Two work folders arranged on either side of a project brief"
}
const validServices = new Set(SERVICES.map(service => service.slug))
const slugs = new Set()

if (articles.length !== 10) throw new Error('Expected exactly 10 articles')
const rows = articles.map(([slug, title, service, excerpt, sections], index) => {
  if (!/^[a-z0-9-]+$/.test(slug) || slugs.has(slug) || !validServices.has(service) || sections.length !== 4) {
    throw new Error('Invalid article: ' + slug)
  }
  slugs.add(slug)
  const coverAlt = coverDescriptions[slug]
  if (!coverAlt) throw new Error('Missing cover description: ' + slug)
  const related = index === 1 ? articles[0] : articles[1]
  const source = service === 'ai-search-visibility'
    ? '<p>Further reading: <a href="https://developers.google.com/search/docs/appearance/ai-features">Google Search Central on AI features and your website</a>.</p>'
    : ''
  const body = sections.map(([heading, paragraph]) => '<h2>' + escape(heading) + '</h2><p>' + escape(paragraph) + '</p>').join('\n')
  if (body.split(/\s+/).length < 200) throw new Error('Article too short: ' + slug)

  return {
    id: Date.now() + index,
    slug,
    title,
    excerpt,
    content_html: '<p>' + escape(excerpt) + '</p>' + body +
      '<h2>Discuss a project with P2V Labs</h2><p>Explore our <a href="/services/' + service +
      '">service scope</a> or <a href="/contact?source=' + slug +
      '">share your brief and timeline</a>. For a smaller first engagement, see <a href="/blog/' +
      related[0] + '">' + escape(related[1]) + '</a>.</p>' + source +
      '<p><em>Cover image: AI-generated editorial illustration.</em></p>',
    cover_image_url: origin + assetRoot + '/' + slug + '.jpg',
    cover_image_alt: coverAlt,
    meta_description: excerpt,
    author: null,
    status: 'published',
    published_at: now,
    created_at: now,
    updated_at: now,
  }
})

const coverHashes = new Set()
for (const { slug } of rows) {
  const cover = slug + '.jpg'
  const asset = await fs.readFile(new URL('../public' + assetRoot + '/' + cover, import.meta.url))
  if (asset[0] !== 0xff || asset[1] !== 0xd8 || asset.length < 10000) throw new Error('Invalid JPEG: ' + cover)
  const hash = createHash('sha256').update(asset).digest('hex')
  if (coverHashes.has(hash)) throw new Error('Duplicate cover artwork: ' + cover)
  coverHashes.add(hash)
}

console.table(rows.map(({ slug, title }) => ({ slug, title })))
if (!process.argv.includes('--publish')) process.exit(0)

// The live website must serve the assets before any article references them.
for (const url of new Set(rows.map(row => row.cover_image_url))) {
  let response
  try {
    response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(15000) })
  } catch (error) {
    throw new Error('Unable to verify the live cover at ' + url, { cause: error })
  }
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
    throw new Error('Deploy the editorial cover before publishing: ' + url)
  }
}

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error('Load the site CMS environment before publishing')
}
const cms = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
const lookup = () => cms.from('blog_posts').select('slug,status,cover_image_url').in('slug', [...slugs])
const existing = await lookup()
if (existing.error) throw new Error('CMS lookup failed: ' + existing.error.message)
const expected = new Map(rows.map(row => [row.slug, row]))
for (const row of existing.data) {
  if (row.status !== 'published' || row.cover_image_url !== expected.get(row.slug).cover_image_url) {
    throw new Error('Resolve existing CMS entry before publishing: ' + row.slug)
  }
}

const existingSlugs = new Set(existing.data.map(row => row.slug))
const missing = rows.filter(row => !existingSlugs.has(row.slug))
if (missing.length) {
  const result = await cms.from('blog_posts').insert(missing)
  if (result.error) throw new Error('CMS publish failed: ' + result.error.message)
}
const verified = await lookup()
if (verified.error || verified.data.length !== rows.length || verified.data.some(row => row.status !== 'published' || row.cover_image_url !== expected.get(row.slug).cover_image_url)) {
  throw new Error('Could not verify all 10 CMS rows after publication')
}
console.log('Verified ' + rows.length + ' CMS entries (' + missing.length + ' new).')
for (const { slug } of rows) console.log(origin + '/blog/' + slug)
