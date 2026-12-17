'use client'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import useMediaDialog from '../ui/useMediaDialog.js'
import Icon from '../ui/Icon.jsx'
import Tag from '../ui/Tag.jsx'

/**
 * Full-screen photo lightbox with prev/next navigation, ESC to close,
 * arrow-key navigation, and a side info panel. Keeps a plain <img> tag here
 * (rather than next/image) because the image needs free max-width/max-height
 * sizing within the overlay; next/image's optimization win is marginal in a
 * full-screen modal that the user has already actively opened.
 *
 * Deliberately a dark surface (amp-ink-pill ground, white chrome) so the
 * photograph is the only bright thing on screen; the side info panel is the
 * one white area. Violet is the single accent, matching VideoModal.
 */
export default function PhotoLightbox({ items, index, onClose, onChange }) {
  const dialog = useMediaDialog()
  const item = items[index]
  const swipe = useRef(null)
  function finishSwipe(event) {
    const start = swipe.current
    swipe.current = null
    if (!start || event.touches.length) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(end.clientY - start.clientY) * 1.5) return
    onChange(Math.max(0, Math.min(items.length - 1, index - Math.sign(dx))))
  }

  useEffect(() => {
    const h = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft'  && index > 0)                onChange(index - 1)
      if (e.key === 'ArrowRight' && index < items.length - 1) onChange(index + 1)
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  if (!item) return null

  if (typeof document === 'undefined') return null

  /* Portaled to <body>. RootClient renders <main className="relative z-10">,
   which is a positioned element with a z-index and therefore its own
   stacking context - so every z-index inside it, including this overlay's,
   is scoped to that z-10 layer. The navbar and the mobile bottom nav live
   OUTSIDE main at z-50, so they painted over the whole overlay and, fatally,
   over the close button sitting in the top-right corner: there was no
   visible way out of the modal. Escaping main is the fix; z-100 then clears
   the fixed chrome for real. */
  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-label={item.title} className="fixed inset-0 z-[100] bg-amp-ink-pill/35 backdrop-blur-xl flex flex-col md:flex-row">
      {/* Floating close - top-right of the viewport, above everything. */}
      <button
        onClick={onClose}
        className="fixed top-5 right-5 md:top-7 md:right-7 z-[110] w-11 h-11 rounded-md flex items-center justify-center bg-white/95 text-black hover:bg-amp-ink-pill hover:text-white border border-amp-hairline backdrop-blur-sm transition-colors shadow-lg"
        aria-label="Close"
      >
        <Icon n="x" s={20} />
      </button>

      <div
        className="flex-1 relative flex items-center justify-center p-4 md:p-10 min-h-[55vw] md:min-h-0"
        onClick={onClose}
      >
        {index > 0 && (
          <button
            onClick={(e) => { e.stopPropagation(); onChange(index - 1) }}
            className="absolute left-3 md:left-5 z-10 w-9 h-9 rounded-md border border-white/30 bg-amp-ink-pill/20 flex items-center justify-center text-white hover:border-white/60 hover:bg-amp-ink-pill/40 transition-colors backdrop-blur-sm"
            aria-label="Previous"
          >
            <Icon n="arrow" s={16} c="currentColor" style={{ transform: 'rotate(180deg)' }} />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={item.id}
          onTouchStart={e=>{swipe.current=e.touches.length===1?e.touches[0]:null}}
          onTouchEnd={finishSwipe}
          onTouchCancel={()=>{swipe.current=null}}
          src={item.imageUrl}
          alt={item.title}
          className="max-w-full object-contain shadow-2xl"
          style={{ maxHeight: 'min(75vh, 600px)' }}
          onClick={(e) => e.stopPropagation()}
        />

        {index < items.length - 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); onChange(index + 1) }}
            className="absolute right-3 md:right-5 z-10 w-9 h-9 rounded-md border border-white/30 bg-amp-ink-pill/20 flex items-center justify-center text-white hover:border-white/60 hover:bg-amp-ink-pill/40 transition-colors backdrop-blur-sm"
            aria-label="Next"
          >
            <Icon n="arrow" s={16} c="currentColor" />
          </button>
        )}

        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold tracking-[0.08em] uppercase tabular-nums text-white/70 bg-amp-ink-pill/30 rounded-md backdrop-blur-sm px-2 py-1">
          {index + 1} / {items.length}
        </p>
      </div>

      {/* the one light area in the overlay - white panel, black heading, so
          the caption copy stays readable without lifting the dark stage. */}
      <div className="md:w-72 bg-white flex flex-col p-6 overflow-y-auto border-t border-amp-hairline md:border-t-0 md:border-l shadow-2xl">
        {/* neutral chip rather than Tag's accented `red` variant - violet is
            already this overlay's one accent and it lives on the dark
            chrome, so the light panel stays monochrome. */}
        <Tag>{item.subcategory}</Tag>
        <h2 className="font-plex text-xl font-semibold tracking-[-0.01em] text-black leading-tight mt-6 mb-1">{item.title}</h2>
        <p className="text-xs text-amp-caption mb-4">{item.client} · {item.date}</p>
        <p className="text-sm text-amp-body leading-relaxed mb-5">{item.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
        </div>
      </div>
    </div>,
    document.body,
  )
}
