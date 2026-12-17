import { createServerClient, SB_PUBLIC } from './supabase.js'
import { VIDEO_ITEMS, PHOTO_ITEMS } from '../data/reelItems.js'

export async function loadReelItems() {
  /* Fall back to bundled items if Supabase env vars are missing (e.g. local
     dev without .env.local). Same shape as the Vite app's silent fallback. */
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return { videos: VIDEO_ITEMS, photos: PHOTO_ITEMS }
  }

  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('reel_items')
      .select('*')
      .eq('approved', true)
      .order('created_at', { ascending: false })

    if (error || !data?.length) {
      return { videos: VIDEO_ITEMS, photos: PHOTO_ITEMS }
    }

    const videos = data.filter((r) => r.category === 'video').map((r) => ({
      id: r.id, category: r.category, subcategory: r.subcategory,
      title: r.title, client: r.client, description: r.description,
      videoUrl:     r.file_path === 'videos/munroe.mp4' ? '/growth-lab/munroe.mp4' : SB_PUBLIC(`reel/${r.file_path}`),
      thumbnailUrl: r.thumbnail_path ? SB_PUBLIC(`reel/${r.thumbnail_path}`) : null,
      duration: r.duration, tags: r.tags || [],
      date: r.created_at?.slice(0, 4), featured: r.featured,
      orientation: r.orientation || 'landscape',
    }))
    const photos = data.filter((r) => r.category === 'photo').map((r) => ({
      id: r.id, category: r.category, subcategory: r.subcategory,
      title: r.title, client: r.client, description: r.description,
      imageUrl: SB_PUBLIC(`reel/${r.file_path}`),
      tags: r.tags || [], date: r.created_at?.slice(0, 4), featured: r.featured,
      aspectRatio: r.aspect_ratio || '3/2',
    }))

    return {
      videos: videos.length ? videos : VIDEO_ITEMS,
      photos: photos.length ? photos : PHOTO_ITEMS,
    }
  } catch {
    return { videos: VIDEO_ITEMS, photos: PHOTO_ITEMS }
  }
}
