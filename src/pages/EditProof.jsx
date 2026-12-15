import { useState } from 'react'
import { ArrowRight, Check, FileCode2, RotateCcw } from 'lucide-react'

const sample = ['api', 'ui', 'api']
const original = [...sample].sort()
const proposed = [...new Set(sample)]

function CodeLine({ number, change, children }) {
  return (
    <div className={`proof-line${change ? ` proof-line--${change}` : ''}`}>
      <span className="proof-gutter" aria-hidden="true">
        {change === 'add' ? '+' : change === 'remove' ? '−' : number}
      </span>
      {change && <span className="visually-hidden">{change === 'add' ? 'Added line' : 'Removed line'}</span>}
      <code>{children}</code>
    </div>
  )
}

export default function EditProof() {
  const [view, setView] = useState('proposal')
  const [isApplied, setIsApplied] = useState(false)
  const isOriginal = view === 'original'
  const isReview = !isOriginal && !isApplied

  function advanceExample() {
    setIsApplied(isReview)
    setView('proposal')
  }

  return (
    <section className="edit-proof" aria-labelledby="proof-title">
      <div className="proof-brief">
        <h2 id="proof-title">Try an agent edit</h2>
        <p>Remove duplicate tags and preserve their order.</p>
      </div>
      <div className="proof-window">
        <div className="proof-toolbar">
          <span className="proof-filename"><FileCode2 size={14} aria-hidden="true" /> tags.ts</span>
          <div className="proof-views" role="group" aria-label="Compare the edit">
            <button type="button" aria-pressed={isOriginal} onClick={() => setView('original')}>Original</button>
            <button type="button" aria-pressed={!isOriginal} onClick={() => setView('proposal')}>
              {isApplied ? 'Applied' : 'Proposed'}
            </button>
          </div>
        </div>

        <div className="proof-code" key={isReview ? 'diff' : view} aria-label={isOriginal ? 'Original code' : isApplied ? 'Applied code' : 'Proposed code changes'}>
          <CodeLine number={1}>
            <span className="code-keyword">export function</span> uniqueTags(tags: string[]) {'{'}
          </CodeLine>
          {(isOriginal || isReview) && (
            <CodeLine number={2} change={isReview ? 'remove' : undefined}>
              {'  '}<span className="code-keyword">return</span> tags.sort()
            </CodeLine>
          )}
          {!isOriginal && (
            <CodeLine number={2} change={isReview ? 'add' : undefined}>
              {'  '}<span className="code-keyword">return</span> [...new Set(tags)]
            </CodeLine>
          )}
          <CodeLine number={3}>{'}'}</CodeLine>
        </div>

        <div className="proof-output" aria-live="polite">
          <div><span>Input</span><code>{JSON.stringify(sample)}</code></div>
          <div><span>{isReview ? 'Preview' : 'Output'}</span><code>{JSON.stringify(isOriginal ? original : proposed)}</code></div>
        </div>

        <div className="proof-actions">
          <span className="proof-status" role="status">
            {isApplied ? <><Check size={14} aria-hidden="true" /> Edit applied</> : 'Interactive example'}
          </span>
          <button className="proof-apply" type="button" onClick={advanceExample}>
            {isApplied ? <>Reset example <RotateCcw size={14} aria-hidden="true" /></> :
              isOriginal ? <>Review edit <ArrowRight size={15} aria-hidden="true" /></> :
                <>Apply edit <ArrowRight size={15} aria-hidden="true" /></>}
          </button>
        </div>
      </div>
    </section>
  )
}
