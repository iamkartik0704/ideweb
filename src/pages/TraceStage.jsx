import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import './TraceStage.css'

// The function and input are visible in comπle's demo at 00:25.
const source = [
  '// Keep the lowest-cost routes first.',
  'function sortRoutes(costs) {',
  '  for (let i = 1; i < costs.length; i++) {',
  '    const cost = costs[i];',
  '    let j = i - 1;',
  '',
  '    while (j >= 0 && costs[j] > cost) {',
  '      costs[j + 1] = costs[j];',
  '      j--;',
  '    }',
  '',
  '    costs[j + 1] = cost;',
  '  }',
  '',
  '  return costs;',
  '}',
]

function traceSortRoutes() {
  const costs = [8, 3, 6, 2, 5]
  const frames = []
  function capture(line, label, variables = {}) {
    frames.push({ index: frames.length, line, label, variables, dataStructureState: [...costs] })
  }

  capture(2, 'Read the input array')
  for (let i = 1; i < costs.length; i++) {
    const cost = costs[i]
    let j = i - 1
    capture(7, `Compare ${costs[j]} with ${cost}`, { i, j, cost })
    while (j >= 0 && costs[j] > cost) {
      costs[j + 1] = costs[j]
      capture(8, `Move ${costs[j]} one place right`, { i, j, cost })
      j--
    }
    costs[j + 1] = cost
    capture(12, `Insert ${cost} at index ${j + 1}`, { i, j, cost })
  }
  capture(15, 'Return the sorted array')
  return frames
}

const frames = traceSortRoutes()
const lastStep = frames.length - 1

export default function TraceStage() {
  const host = useRef(null)
  const scene = useRef(null)
  const labels = useRef([])
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [nearby, setNearby] = useState(false)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [ready, setReady] = useState(false)
  const currentFrame = useRef(frames[0])
  const frame = frames[active]

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setNearby(entry.isIntersecting)
      if (entry.isIntersecting) setShouldLoad(true)
    }, { rootMargin: '220px' })
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!shouldLoad) return
    let cancelled = false
    function fallback(event) {
      event?.preventDefault()
      setReady(false)
    }
    import('./renderTraceStage').then(({ default: render }) => {
      if (cancelled) return
      scene.current = render(host.current, labels, currentFrame.current, fallback)
      setReady(true)
    }).catch(() => { if (!cancelled) fallback() })
    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [shouldLoad])

  useEffect(() => {
    currentFrame.current = frame
    scene.current?.select(frame)
  }, [frame])

  useEffect(() => {
    if (!playing || active === lastStep || !nearby) return
    const timer = window.setTimeout(() => setActive(active + 1), 850)
    return () => window.clearTimeout(timer)
  }, [active, playing, nearby])

  function move(next) {
    setPlaying(false)
    setActive(next)
  }

  const isPlaying = playing && active !== lastStep
  return (
    <section className="trace-section page-width" id="trace" aria-labelledby="trace-title">
      <div className="trace-heading" data-scroll-motion="heading">
        <h2 className="section-heading" id="trace-title">See what changes at each line.</h2>
        <p>Step through the same sorting example shown in comπle’s DSA Explainer.</p>
      </div>
      <div className="trace-workbench">
        <div className="trace-file">
          <div className="trace-filename">sort-routes.js</div>
          <div className="trace-code" aria-label="Algorithm source">
            {source.map((line, index) => (
              <div className={frame.line === index + 1 ? 'is-active' : ''} key={index}>
                <span aria-hidden="true">{index + 1}</span><code>{line || ' '}</code>
              </div>
            ))}
          </div>
        </div>
        <div className="trace-model">
          <div className="trace-model-meta"><span>Array state</span><span>Line {frame.line}</span></div>
          <div className="trace-scene" data-ready={ready} data-scroll-motion="trace">
            <div ref={host} className="trace-webgl" aria-hidden="true" />
            <div className="trace-bar-labels" aria-hidden="true" hidden={!ready}>
              {frame.dataStructureState.map((value, index) => (
                <span key={index} ref={(node) => { labels.current[index] = node }}>{value}</span>
              ))}
            </div>
            {!ready && (
              <div className="trace-flat" aria-hidden="true">
                {frame.dataStructureState.map((value, index) => (
                  <div key={index} data-i={frame.variables.i === index} data-j={frame.variables.j === index} style={{ '--bar-height': `${value / 8 * 100}%` }}>{value}</div>
                ))}
              </div>
            )}
          </div>
          <div className="trace-readout" aria-live={isPlaying ? 'off' : 'polite'}>
            <strong>{frame.label}</strong>
            <code>[{frame.dataStructureState.join(', ')}]</code>
            {Object.entries(frame.variables).length > 0 && (
              <div className="trace-variables">
                {Object.entries(frame.variables).map(([name, value]) => <code key={name}>{name} = {value}</code>)}
              </div>
            )}
          </div>
        </div>
        <div className="trace-controls" role="group" aria-label="Execution trace controls">
          <button type="button" aria-label="Reset trace" onClick={() => move(0)}><RotateCcw size={16} aria-hidden="true" /></button>
          <button type="button" aria-label="Previous step" disabled={active === 0} onClick={() => move(active - 1)}><ChevronLeft size={19} aria-hidden="true" /></button>
          <button type="button" className="trace-play" aria-label={isPlaying ? 'Pause trace' : 'Play trace'} onClick={() => {
            if (active === lastStep) setActive(0)
            setPlaying(!isPlaying)
          }}>{isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}</button>
          <button type="button" aria-label="Next step" disabled={active === lastStep} onClick={() => move(active + 1)}><ChevronRight size={19} aria-hidden="true" /></button>
          <input type="range" aria-label="Trace step" min="0" max={lastStep} value={active} onChange={(event) => move(Number(event.target.value))} />
          <output>{active + 1} / {frames.length}</output>
        </div>
      </div>
    </section>
  )
}
