import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import './LampIntro.css'

const storageKey = 'compile-lamp-seen'

function shouldShowLamp() {
  if (location.hash && location.hash !== '#top') return false
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return false
  try {
    return sessionStorage.getItem(storageKey) !== '1'
  } catch {
    return true
  }
}

export default function LampIntro({ onEnter }) {
  const [open, setOpen] = useState(shouldShowLamp)
  const dialogRef = useRef(null)
  const drag = useRef(null)
  const timer = useRef(null)

  useLayoutEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    const body = document.body
    const previousOverflow = body.style.overflow
    dialog.showModal()
    body.style.overflow = 'hidden'

    return () => {
      clearTimeout(timer.current)
      dialog.close()
      body.style.overflow = previousOverflow
    }
  }, [open])

  function enter(animate = true) {
    const dialog = dialogRef.current
    if (dialog.dataset.lit === 'true') return
    dialog.dataset.lit = 'true'
    try {
      sessionStorage.setItem(storageKey, '1')
    } catch {
      // The switch still works when site storage is disabled.
    }

    function finish() {
      dialog.close()
      setOpen(false)
      onEnter()
    }

    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else timer.current = window.setTimeout(finish, 360)
  }

  function moveLight(event) {
    const style = dialogRef.current.style
    style.setProperty('--beam-x', event.clientX + 'px')
    style.setProperty('--beam-y', event.clientY + 'px')
    if (drag.current?.id !== event.pointerId) return
    const distance = Math.max(0, event.clientY - drag.current.y)
    style.setProperty('--pull-distance', Math.min(distance, 58) + 'px')
  }

  function startPull(event) {
    if (!event.isPrimary || event.button !== 0) return
    drag.current = { id: event.pointerId, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function releasePull(event) {
    if (drag.current?.id !== event.pointerId) return
    const pulled = event.type === 'pointerup' && event.clientY - drag.current.y >= 26
    drag.current = null
    if (pulled) enter()
    else dialogRef.current.style.removeProperty('--pull-distance')
  }

  function hideLight() {
    const style = dialogRef.current.style
    style.removeProperty('--beam-x')
    style.removeProperty('--beam-y')
  }

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      className="lamp-intro"
      aria-labelledby="lamp-title"
      aria-describedby="lamp-instruction"
      onPointerMove={moveLight}
      onPointerLeave={hideLight}
      onCancel={(event) => { event.preventDefault(); enter(false) }}
    >
      <div className="lamp-darkness" aria-hidden="true" />
      <div className="lamp-fixture" aria-hidden="true">
        <div className="lamp-stem" />
        <div className="lamp-socket" />
        <div className="lamp-shade"><span className="lamp-mark">π</span></div>
        <div className="lamp-rim" />
        <div className="lamp-bulb" />
      </div>
      <button
        type="button"
        className="lamp-switch"
        aria-label="Pull the lamp cord"
        onPointerDown={startPull}
        onPointerUp={releasePull}
        onPointerCancel={releasePull}
        onLostPointerCapture={releasePull}
        onClick={() => enter()}
      >
        <span className="lamp-cord" aria-hidden="true" />
        <span className="lamp-handle" aria-hidden="true" />
      </button>
      <div className="lamp-message">
        <h2 id="lamp-title">Turn on<br />the light.</h2>
        <p id="lamp-instruction">
          <span className="lamp-cursor-hint">Move your cursor to peek through. </span>
          <span className="lamp-pull-hint">Pull the cord to light the page.</span>
          <span className="lamp-touch-hint">Tap or pull the cord to light the page.</span>
        </p>
      </div>
      <button type="button" className="lamp-skip" onClick={() => enter(false)}>
        Skip intro <ArrowRight size={15} aria-hidden="true" />
      </button>
    </dialog>
  )
}
