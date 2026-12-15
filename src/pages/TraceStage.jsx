import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import './TraceStage.css'

const frames = [
  { line: 10, label: 'for loop', values: [['i', '1'], ['runSum', '0'], ['maxi', '0']] },
  { line: 12, label: 'read value', values: [['i', '2'], ['runSum', '1'], ['maxi', '1']] },
  { line: 15, label: 'extend window', values: [['i', '3'], ['runSum', '3'], ['maxi', '3']] },
  { line: 20, label: 'commit maximum', values: [['i', '4'], ['runSum', '2'], ['maxi', '3']] },
]

const codeLines = [
  [9, 'int runSum = 0;'],
  [10, 'for (int i = 0; i < n; i++) {'],
  [12, '  runSum += nums[i];'],
  [15, '  maxi = max(maxi, runSum);'],
  [20, '  if (runSum < 0) runSum = 0;'],
]

export default function TraceStage() {
  const host = useRef(null)
  const scene = useRef(null)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    import('./renderTraceStage').then(({ default: render }) => {
      if (cancelled) return
      scene.current = render(host.current, 0)
      setReady(true)
    }).catch(() => setReady(false))
    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  useEffect(() => {
    scene.current?.select(active)
  }, [active])

  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setInterval(() => setActive((value) => (value + 1) % frames.length), 2300)
    return () => window.clearInterval(timer)
  }, [playing])

  const frame = frames[active]

  return (
    <section className="trace-section page-width" id="trace" aria-labelledby="trace-title">
      <div className="trace-heading">
        <div>
          <p className="eyebrow">DSA Explainer / live trace</p>
          <h2 className="section-heading" id="trace-title">Then watch it run.</h2>
        </div>
        <p className="trace-intro">Compile turns a running algorithm into a readable sequence: active line, changing variables, no guesswork.</p>
      </div>

      <div className="trace-workbench">
        <div className="trace-copy">
          <div className="trace-copy-top">
            <span className="trace-kicker">findMaxLength.cpp</span>
            <span className="trace-status"><i aria-hidden="true" /> {ready ? 'Live' : 'Loading'}</span>
          </div>
          <p className="trace-step">{frame.label}</p>
          <div className="trace-values" aria-live="polite">
            {frame.values.map(([name, value]) => <div key={name}><span>{name}</span><strong>{value}</strong></div>)}
          </div>
          <div className="trace-controls" role="group" aria-label="Execution trace controls">
            <button type="button" aria-label="Previous step" onClick={() => setActive((value) => (value - 1 + frames.length) % frames.length)}><ChevronLeft size={17} /></button>
            <button type="button" className="trace-play" aria-label={playing ? 'Pause trace' : 'Play trace'} onClick={() => setPlaying((value) => !value)}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
            <button type="button" aria-label="Next step" onClick={() => setActive((value) => (value + 1) % frames.length)}><ChevronRight size={17} /></button>
            <button type="button" className="trace-reset" aria-label="Reset trace" onClick={() => { setActive(0); setPlaying(true) }}><RotateCcw size={15} /></button>
          </div>
        </div>

        <div className="trace-scene" data-ready={ready}>
          <div ref={host} className="trace-webgl" aria-hidden="true" />
          <div className="trace-scene-label trace-scene-label--top">execution rail</div>
          <div className="trace-scene-label trace-scene-label--bottom">step {active + 1} / {frames.length}</div>
        </div>
      </div>

      <div className="trace-code" aria-label="Algorithm source">
        {codeLines.map(([line, code]) => <div className={frame.line === line ? 'is-active' : ''} key={line}><span>{line}</span><code>{code}</code></div>)}
      </div>
    </section>
  )
}
