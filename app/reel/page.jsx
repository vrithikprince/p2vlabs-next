import {loadReelItems} from '../../lib/reel'
import ReelClient from '../../components/reel/ReelClient.jsx'
import { buildPageMetadata } from '../../lib/seo.js'

export const revalidate = 3600

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'Our Work - The Reel',
    description:
      'Explore P2V Labs portfolio - cinematic brand reels, product photography, food photography, and corporate films created for businesses across Ahmedabad and Gujarat.',
    path: '/reel',
  })
}

export default async function ReelPage() {
  const { videos, photos } = await loadReelItems()
  return <ReelClient videoItems={videos} photoItems={photos}/>
}