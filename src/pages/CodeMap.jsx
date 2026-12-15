import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, Box, FileCode2, Folder, Monitor, RotateCcw, Search } from 'lucide-react'
import { byId, edges, files } from './codeMapData'
import './CodeMap.css'

function FlatMap({ selected }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return
    const styles = getComputedStyle(canvas)
    const selection = styles.getPropertyValue('--signal').trim()
    const edge = styles.getPropertyValue('--border-strong').trim()

    function draw() {
      const { clientWidth: width, clientHeight: height } = canvas
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * ratio
      canvas.height = height * ratio
      context.scale(ratio, ratio)

      for (const [from, to] of edges) {
        const [x, y] = byId[from].flat.map((percent, axis) => percent * (axis ? height : width) / 100)
        const [tx, ty] = byId[to].flat.map((percent, axis) => percent * (axis ? height : width) / 100)
        const active = from === selected || to === selected
        context.strokeStyle = active ? selection : edge
        context.lineWidth = active ? 1.65 : 1
        context.beginPath()
        context.moveTo(x, y)
        context.bezierCurveTo(x, (y + ty) / 2, tx, (y + ty) / 2, tx, ty)
        context.stroke()
      }
    }

    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    return () => observer.disconnect()
  }, [selected])

  return <canvas className="map-flat" ref={canvasRef} aria-hidden="true" />
}

function FileExplorer({ active, onSelect }) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const matchingFiles = files.filter((file) => file.path.toLowerCase().includes(term))

  return (
    <aside className="map-explorer" aria-label="Source explorer">
      <div className="map-explorer-label"><Folder size={15} aria-hidden="true" /> renderer / src</div>
      <form className="map-search" role="search" aria-label="Find a source file" onSubmit={(event) => {
        event.preventDefault()
        if (matchingFiles.length) onSelect(matchingFiles[0].id)
      }}>
        <Search size={15} aria-hidden="true" />
        <input
          type="search"
          aria-label="Find file"
          placeholder="Find file…"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>
      <div className="map-source-files" role="group" aria-label="Source files">
        {matchingFiles.map((file) => (
          <button type="button" key={file.id} aria-pressed={active === file.id} onClick={() => onSelect(file.id)}>
            <FileCode2 size={14} aria-hidden="true" /> <span>{file.name}</span>
          </button>
        ))}
        {matchingFiles.length === 0 && <p role="status">No matching files.</p>}
      </div>
    </aside>
  )
}

export default function CodeMap({ switcher, showEditor, children }) {
  const [active, setActive] = useState('app')
  const [view, setView] = useState('3D')
  const [ready, setReady] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const sceneHost = useRef(null)
  const scene = useRef(null)
  const fileHeading = useRef(null)
  const labels = useRef(new Map())
  const drag = useRef(null)
  const selected = useRef(active)
  const wants3D = view === '3D' && !unavailable
  const show3D = wants3D && ready
  const activeFile = byId[active]
  const usedBy = files.filter((file) => file.imports.includes(active))

  useEffect(() => {
    selected.current = active
    scene.current?.select(active)
  }, [active])

  useEffect(() => {
    if (!wants3D) return
    const host = sceneHost.current
    let cancelled = false

    function onRendererUnavailable(event) {
      event?.preventDefault()
      setUnavailable(true)
    }

    import('./renderCodeMap').then(({ default: render }) => {
      if (cancelled) return
      scene.current = render(host, labels, selected.current, onRendererUnavailable)
      setReady(true)
    }).catch(() => {
      if (!cancelled) onRendererUnavailable()
    })

    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [wants3D])

  function changeView(next) {
    if (next !== view) setReady(false)
    setView(next)
  }

  function followImport(id) {
    setActive(id)
    fileHeading.current?.focus({ preventScroll: true })
  }

  function beginDrag(event) {
    if (!show3D || !event.isPrimary || event.button !== 0 || event.target.closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false }
  }

  function moveDrag(event) {
    if (!drag.current || !event.isPrimary) return
    const gesture = drag.current
    if (!gesture.moved && Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < 5) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    scene.current?.orbit(-dx * 0.007, event.pointerType === 'touch' ? 0 : dy * 0.006)
    Object.assign(gesture, { x: event.clientX, y: event.clientY, moved: true })
  }

  function endDrag() {
    drag.current = null
  }

  function releaseDrag(event) {
    if (!event.isPrimary) return
    if (drag.current && !drag.current.moved) {
      const id = scene.current?.pick(event.clientX, event.clientY)
      if (id) setActive(id)
    }
    endDrag()
  }

  return (
    <section className="code-map" id="code-map" aria-labelledby="map-title">
      <div className="map-toolbar workspace-bar">
        <div className="map-title">
          {showEditor ? <Monitor size={17} aria-hidden="true" /> : <Box size={17} aria-hidden="true" />}
          <h2 id="map-title">{showEditor ? 'Compile Desktop' : 'Codebase Visualizer'}</h2>
        </div>
        {switcher}
        {!showEditor && <div className="map-modes" role="group" aria-label="Map view">
          <button type="button" aria-pressed={!wants3D} onClick={() => changeView('2D')}>2D</button>
          <button type="button" aria-pressed={wants3D} disabled={unavailable} onClick={() => changeView('3D')}>3D</button>
        </div>}
      </div>

      {showEditor && children}
      <div className="map-layout" hidden={showEditor}>
        <div className="map-view">
          <div
            className="map-stage"
            data-view={show3D ? '3d' : '2d'}
            onPointerDown={beginDrag}
            onPointerMove={moveDrag}
            onLostPointerCapture={endDrag}
            onPointerUp={releaseDrag}
            onPointerCancel={endDrag}
          >
            <div ref={sceneHost} className="map-webgl" aria-hidden="true" />
            {!show3D && <FlatMap selected={active} />}
            <div className="map-nodes" role="group" aria-label="Files on the dependency map">
              {files.map((file) => (
                <button
                  key={file.id}
                  ref={(node) => {
                    if (node) labels.current.set(file.id, node)
                    else labels.current.delete(file.id)
                  }}
                  type="button"
                  className="map-node"
                  aria-label={file.name}
                  aria-pressed={active === file.id}
                  style={{ '--flat-x': `${file.flat[0]}%`, '--flat-y': `${file.flat[1]}%` }}
                  onClick={() => setActive(file.id)}
                >
                  <span className="map-node-full">{file.name}</span>
                  <span className="map-node-short">{file.short ?? file.name.split('.')[0]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="map-controls">
            <span>{show3D ? 'Drag to orbit · Select a file' : 'Select a file to trace its imports'}</span>
            {unavailable && <span className="map-fallback">2D mode</span>}
            {show3D && (
              <div className="map-orbit" role="group" aria-label="Rotate the map">
                <button type="button" aria-label="Rotate left" onClick={() => scene.current?.orbit(-0.27)}><ArrowLeft size={17} aria-hidden="true" /></button>
                <button type="button" aria-label="Rotate right" onClick={() => scene.current?.orbit(0.27)}><ArrowRight size={17} aria-hidden="true" /></button>
                <button type="button" aria-label="Reset camera" onClick={() => scene.current?.reset()}><RotateCcw size={16} aria-hidden="true" /></button>
              </div>
            )}
          </div>
        </div>

        <FileExplorer active={active} onSelect={setActive} />

        <aside className="map-inspector" aria-label="Selected file">
          <div className="map-file-summary" aria-live="polite">
            <div className="map-file-kind"><FileCode2 size={16} aria-hidden="true" /> {activeFile.kind}</div>
            <h3 ref={fileHeading} tabIndex={-1}>{activeFile.name}</h3>
            <code>src/renderer/src/{activeFile.path}</code>
            <p>{activeFile.detail}</p>
            <pre className="map-excerpt" aria-label="Source excerpt"><code>{activeFile.excerpt}</code></pre>
          </div>

          {activeFile.imports.length > 0 && (
            <div className="map-file-links">
              <h4>Imports</h4>
              {activeFile.imports.map((id) => (
                <button type="button" key={id} onClick={() => followImport(id)}>
                  {byId[id].name} <ArrowDownRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          {usedBy.length > 0 && (
            <div className="map-file-links">
              <h4>Imported by</h4>
              {usedBy.map((file) => (
                <button type="button" key={file.id} onClick={() => followImport(file.id)}>
                  {file.name} <ArrowDownRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
      <div className="map-caption" hidden={showEditor}>{files.length} files · {edges.length} imports · A subset of Compile’s desktop editor</div>
    </section>
  )
}
