import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight } from 'lucide-react'

const scrollMotion = '(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 48rem)'

export default function GalleryIndex({ previews }) {
  const railRef = useRef(null)
  const manual = useRef(false)
  const [{ atStart, atEnd }, setEdges] = useState({ atStart: true, atEnd: false })

  useEffect(() => {
    const rail = railRef.current
    const preference = matchMedia(scrollMotion)
    let frame = 0
    let visible = false

    function syncEdges() {
      const start = rail.scrollLeft < 2
      const end = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2
      setEdges(current => current.atStart === start && current.atEnd === end ? current : { atStart: start, atEnd: end })
    }

    function updatePosition() {
      frame = 0
      if (manual.current || !visible || !preference.matches) return
      const { top } = rail.getBoundingClientRect()
      const height = document.documentElement.clientHeight
      const progress = Math.max(0, Math.min(1, (height * 0.9 - top) / (height * 0.75)))
      const drift = Math.min(rail.scrollWidth - rail.clientWidth, height * 0.5)
      rail.scrollLeft = drift * progress
    }

    function schedule() {
      if (!frame && visible && preference.matches && !manual.current) frame = requestAnimationFrame(updatePosition)
    }

    const viewport = typeof IntersectionObserver === 'function' && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    }, { rootMargin: '60px 0px' })
    const size = typeof ResizeObserver === 'function' && new ResizeObserver(() => {
      syncEdges()
      schedule()
    })
    if (viewport) viewport.observe(rail)
    if (size) size.observe(rail)
    window.addEventListener('scroll', schedule, { passive: true })
    preference.addEventListener('change', schedule)
    rail.addEventListener('scroll', syncEdges, { passive: true })
    syncEdges()

    return () => {
      cancelAnimationFrame(frame)
      if (viewport) viewport.disconnect()
      if (size) size.disconnect()
      window.removeEventListener('scroll', schedule)
      preference.removeEventListener('change', schedule)
      rail.removeEventListener('scroll', syncEdges)
    }
  }, [])

  function takeControl() {
    manual.current = true
  }

  function move(direction) {
    takeControl()
    const rail = railRef.current
    rail.scrollBy({
      left: direction * rail.clientWidth * 0.8,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <nav className="gallery-index" aria-label="Jump to a comπle screenshot" onFocusCapture={takeControl}>
      <div className="gallery-index-toolbar">
        <a className="gallery-skip" href="#trace">Skip to execution trace <ArrowRight size={14} aria-hidden="true" /></a>
        <div className="gallery-index-buttons">
          <button type="button" className="icon-button" aria-label="Previous screenshots" aria-controls="screenshot-index" disabled={atStart} onClick={() => move(-1)}>
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <button type="button" className="icon-button" aria-label="Next screenshots" aria-controls="screenshot-index" disabled={atEnd} onClick={() => move(1)}>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        className="gallery-rail"
        id="screenshot-index"
        ref={railRef}
        onPointerDown={takeControl}
        onWheel={(event) => { if (event.deltaX || event.shiftKey) takeControl() }}
      >
        {previews.map((item, index) => (
          <li key={item.src}>
            <a className="gallery-thumbnail" href={`#compile-screenshot-${index + 1}`}>
              <img src={item.src} width={item.width} height={item.height} loading="lazy" decoding="async" alt="" />
              <span>{item.name}<ArrowDownRight size={14} aria-hidden="true" /></span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
