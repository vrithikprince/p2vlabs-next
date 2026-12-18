'use client'
import {Pages} from '../../components/layout/Deck'
import { useState } from 'react'

import VideoModal from './VideoModal.jsx'
import PhotoLightbox from './PhotoLightbox.jsx'
import ReelFilters from './ReelFilters.jsx'
import ReelCard from './ReelCard.jsx'
import EmptyState from '../ui/EmptyState.jsx'

/**
 * Client wrapper for the /reel page. Receives the initial (server-fetched)
 * video + photo arrays from the parent Server Component, then handles filter
 * state, modals, and lightbox entirely client-side.
 *
 *   <ReelClient videoItems={...} photoItems={...} />
 */
export default function ReelClient({ videoItems, photoItems, films=false }) {
  const [filter,        setFilter]        = useState('All')
  const [videoModal,    setVideoModal]    = useState(null)
  const [lbItems,       setLbItems]       = useState([])
  const [lbIndex,       setLbIndex]       = useState(0)
  const [lbOpen,        setLbOpen]        = useState(false)

  /* Filter logic preserved from original */
  const filteredVideos = (() => {
    if (filter === 'Food & Restaurant' || filter === 'Photography') return []
    if (filter === 'All') return videoItems
    if (filter === 'Video') {
      return videoItems.filter((v) => v.subcategory !== 'Influencer Work' && v.subcategory !== 'Travel')
    }
    return videoItems.filter((v) => v.subcategory === filter || v.tags.includes(filter))
  })()

  const filteredPhotos = (() => {
    if (filter === 'Video' || filter === 'Influencer Work' || filter === 'Travel') return []
    if (filter === 'All')               return photoItems
    if (filter === 'Photography')       return photoItems.filter((p) => p.subcategory === 'Photography')
    if (filter === 'Food & Restaurant') return photoItems.filter((p) => p.subcategory === 'Food & Restaurant')
    return photoItems.filter((p) => p.subcategory === filter || p.tags.includes(filter))
  })()

  const hasVid   = filteredVideos.length > 0
  const hasPic   = filteredPhotos.length > 0
  const isEmpty  = !hasVid && !hasPic

  const openLightbox = (items, item) => {
    const idx = items.findIndex((i) => i.id === item.id)
    setLbItems(items)
    setLbIndex(idx >= 0 ? idx : 0)
    setLbOpen(true)
  }

  const photoCards = filteredPhotos.map(item => (
    <ReelCard key={item.id} variant="masonry" item={item} onClick={() => openLightbox(filteredPhotos, item)} />
  ))

  return (
    <div className="shelf work-shelf">
      {videoModal && <VideoModal item={videoModal} onClose={() => setVideoModal(null)} />}
      {lbOpen && (
        <PhotoLightbox
          items={lbItems}
          index={lbIndex}
          onClose={() => setLbOpen(false)}
          onChange={setLbIndex}
        />
      )}

      <div className="shelf-head"><h1>{films ? "Studio films." : "Selected work."}</h1><a href="/contact">Start a project ↗</a></div>
 {films ? <a className="under" href="/production">Plan a shoot &nearr;</a> : <ReelFilters active={filter} onChange={setFilter}/>}
      {isEmpty ? (
        <EmptyState label="No work in this category yet." />
      ) : filter === 'Photography' ? (
        <div className="photography-grid" role="group" aria-label="Photography">{photoCards}</div>
      ) : (
        <Pages key={filter} wide>
          {filteredVideos.map(item => (
            <ReelCard key={item.id} variant="video" item={item} onClick={() => setVideoModal(item)} />
          ))}
          {photoCards}
        </Pages>
      )}
    </div>
  )
}
