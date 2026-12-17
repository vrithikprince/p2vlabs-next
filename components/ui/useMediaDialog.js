'use client'
import { useEffect, useRef } from 'react'
import useLockScroll from './useLockScroll'

export default function useMediaDialog() {
  useLockScroll()
  const ref = useRef(null)
  useEffect(() => {
    const panel = ref.current
    if (!panel) return
    const trigger = document.activeElement
    const controls = () => Array.from(panel.querySelectorAll(
      'button:enabled, input:enabled, a[href], [tabindex="0"]'
    )).filter(el => el.getClientRects().length)
    controls()[0]?.focus()
    function cycle(event) {
      if (event.key !== 'Tab') return
      const items = controls()
      const first = items[0], last = items.at(-1)
      if (!first) return
      if (!panel.contains(document.activeElement) ||
          document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }
    document.addEventListener('keydown', cycle)
    return () => {
      document.removeEventListener('keydown', cycle)
      trigger?.focus({preventScroll:true})
    }
  }, [])
  return ref
}
