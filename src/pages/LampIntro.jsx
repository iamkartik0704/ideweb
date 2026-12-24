import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, FileCode2 } from 'lucide-react'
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
    dialogRef.current.style.removeProperty('--pull-distance')
    if (pulled) enter()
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
      aria-label="Turn on the lights"
      aria-describedby="lamp-instruction"
      onPointerMove={moveLight}
      onPointerLeave={hideLight}
      onCancel={(event) => { event.preventDefault(); enter(false) }}
    >
      <div className="lamp-darkness" aria-hidden="true" />
      <div className="lamp-fixture" aria-hidden="true">
        <div className="lamp-stem" />
        <div className="lamp-shade" />
        <div className="lamp-editor">
          <span className="lamp-editor-tab"><FileCode2 size={12} /> main.go</span>
          <code>app.<span>Run</span>()</code>
        </div>
        <div className="lamp-rim" />
        <div className="lamp-bulb" />
      </div>
      <div className="lamp-controls">
        <button
          type="button"
          className="lamp-switch"
          aria-label="Turn on the light"
          onPointerDown={startPull}
          onPointerUp={releasePull}
          onPointerCancel={releasePull}
          onLostPointerCapture={releasePull}
          onClick={() => enter()}
        >
          <span className="lamp-cord" aria-hidden="true" />
          <span className="lamp-handle" aria-hidden="true">
            <img src="/compile-app-icon.png" width="36" height="36" alt="" draggable={false} />
            <span className="lamp-handle-cue"><ArrowDown size={11} /></span>
          </span>
        </button>
        <p id="lamp-instruction">Pull to turn on the light</p>
      </div>
      <button type="button" className="lamp-skip" onClick={() => enter(false)}>
        Skip intro <ArrowRight size={15} aria-hidden="true" />
      </button>
    </dialog>
  )
}
