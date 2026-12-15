import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Box, Maximize, Monitor, Play, X } from 'lucide-react'
import docxContent from '../assets/docxContent.json'
import '../App.css'
import CodeMap from './CodeMap'
import TraceStage from './TraceStage'
import './LandingStudio.css'

const releases = 'https://github.com/iamkartik0704/compile/releases'

const platforms = [
  {
    name: 'Windows',
    version: '2.0.0',
    details: 'Windows installer',
    files: [{ label: 'Installer', format: '.exe', name: 'compile-setup-2.0.0.exe' }],
  },
  {
    name: 'macOS',
    version: '1.1.17',
    details: 'Apple Silicon',
    files: [{ label: 'Apple Silicon', format: '.zip', name: 'compile-macos-14-arm64.zip' }],
  },
  {
    name: 'Linux',
    version: '2.0.0',
    details: 'x64',
    files: [
      { label: 'Debian / Ubuntu', format: '.deb', name: 'compile-linux-amd64-2.0.0.deb' },
      { label: 'Portable', format: '.tar.gz', name: 'compile-linux-amd64-2.0.0.tar.gz' },
    ],
  },
]

const previews = [
  // New captures are cropped from Compile's own public/compile.mp4 demo (00:08, 00:34, 00:25).
  { name: 'Project editor', src: '/compile-project-editor.webp', width: 1568, height: 810, description: 'Browse the project tree and switch between files in the desktop editor.' },
  { name: 'Agent workspace', src: '/compile-agent-workspace.webp', width: 1568, height: 810, description: 'Ask the agent about a file without leaving the project.' },
  { name: 'Trace playback', src: '/compile-algorithm-trace.webp', width: 1568, height: 810, description: 'Follow the active line and watch array values change in DSA Explainer.' },
  { name: 'Editor', src: '/2.png', width: 1920, height: 1128, description: 'Review a proposed AI edit alongside your code.' },
  { name: 'Code map', src: '/3.png', width: 1920, height: 1128, description: 'Trace how your project files connect in the codebase visualizer.' },
  { name: 'Extensions', src: '/5.png', width: 1920, height: 1128, description: 'Browse the extensions marketplace from the editor.' },
  { name: 'Code walkthrough', src: '/1.png', width: 1914, height: 1193, description: 'Step through a C++ algorithm and see how its variables change.' },
  { name: 'Context', src: '/4.png', width: 1920, height: 1128, description: 'Preview the code context the agent sends to its model.' },
  { name: 'Marketplace', src: '/image.png', width: 1918, height: 1199, description: 'Find language support, themes, and tools in the extensions marketplace.' },
]

const features = [
  {
    title: 'A full desktop editor',
    description: 'Edit across tabs and split panes, run commands in the integrated terminal, and manage changes with built-in Git tools.',
    doc: 'features_compile',
    docTitle: 'Features',
  },
  {
    title: 'AI that sees the project',
    description: 'Ask the agent about your codebase, work with your preferred model, and review changes directly in the editor.',
    doc: 'ai_agent',
    docTitle: 'AI Agent',
  },
  {
    title: 'An editor you can extend',
    description: 'Find language support, formatters, themes, and tools in the built-in extensions marketplace.',
    doc: 'extensions',
    docTitle: 'Extensions',
  },
]

const footerSections = [
  ['About', 'About'],
  ['Careers', 'Careers'],
  ['Contact', 'Contact'],
  ['Support', 'Support'],
  ['Press', 'Press'],
  ['Privacy', 'Privacy'],
  ['Terms', 'Terms of Service'],
  ['Legal', 'Legal'],
  ['Sitemap', 'Sitemap'],
]

const documentHeadings = new Set([
  'System Blueprint & Runtime Architecture',
  'Secure IPC Communication Topology',
  'High-Performance Editor & File Engine',
  'Enterprise Security & Process Governance',
  'Phased Engineering Roadmap',
  'Core Components & UI Foundation',
  'Workspace & Window Management',
  'Custom Theme Ecosystem',
  'Proprietary AI & Code Intelligence',
  'Security, Integrations & Developer Tools',
  'Proprietary AI Features (-Themed)',
  'Context & Token Lifecycle Optimization',
  'Advanced AI Debugging: "Fix with AI"',
  'AI Orchestration & Streaming Optimization',
  'The Extensions Marketplace',
  'Architectural Implementation: Mocked Feature Toggle System',
])

function extractSection(doc, name) {
  const elements = Array.from(doc.body.children)
  const heading = new RegExp(`^\\d+\\.\\s*${name}`, 'i')
  const nextHeading = /^(?:\d+\.\s*|Part )/i
  const start = elements.findIndex((element) =>
    element.matches('p') && heading.test(element.querySelector('strong')?.textContent.trim())
  )

  if (start === -1) return

  const content = elements.slice(start + 1)
  const end = content.findIndex((element) =>
    element.matches('p') && nextHeading.test(element.querySelector('strong')?.textContent.trim())
  )
  doc.body.replaceChildren(...(end === -1 ? content : content.slice(0, end)))
}

function documentMarkup(key, title, section) {
  const doc = new DOMParser().parseFromString(docxContent[key], 'text/html')
  if (section) extractSection(doc, section)

  if (doc.body.firstElementChild?.textContent.trim() === title) {
    doc.body.firstElementChild.remove()
  }

  for (const element of Array.from(doc.body.children)) {
    if (element.matches('p') && documentHeadings.has(element.textContent.trim())) {
      const heading = doc.createElement('h3')
      heading.textContent = element.textContent.trim()
      element.replaceWith(heading)
    }
  }

  for (const paragraph of doc.querySelectorAll('p, li')) {
    const emphasis = paragraph.firstElementChild
    if (paragraph.childNodes.length === 1 && emphasis?.matches('strong')) {
      emphasis.replaceWith(...emphasis.childNodes)
    }
  }

  for (const table of doc.querySelectorAll('table')) {
    const container = doc.createElement('div')
    container.className = 'document-table'
    container.tabIndex = 0
    container.setAttribute('role', 'region')
    container.setAttribute('aria-label', 'Scrollable table')
    table.before(container)
    container.append(table)
  }

  return doc.body.innerHTML
}

function suggestedPlatform() {
  const clientPlatform = navigator.userAgentData?.platform || navigator.platform
  if (/android|iphone|ipad|ipod/i.test(navigator.userAgent)) return null
  if (/^mac/i.test(clientPlatform)) return 'macOS'
  if (/linux/i.test(clientPlatform)) return 'Linux'
  if (/^win/i.test(clientPlatform)) return 'Windows'
  return null
}

function downloadUrl(version, file) {
  return `${releases}/download/v${version}/${file.name}`
}

function DownloadPicker() {
  const [platformName, setPlatformName] = useState(() => suggestedPlatform() ?? 'Windows')
  const { version, details, files } = platforms.find(({ name }) => name === platformName)

  return (
    <div className="release-picker">
      <div className="installer-panel">
        <fieldset className="platform-switcher">
          <legend className="visually-hidden">Operating system</legend>
          {platforms.map(({ name }) => (
            <label key={name} className="platform-option">
              <input
                type="radio"
                name="compile-platform"
                value={name}
                checked={name === platformName}
                onChange={(event) => setPlatformName(event.target.value)}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <div className="installer-build">
          <div className="build-meta">
            <strong>Compile v{version}</strong>
            <span>{details}</span>
          </div>
          <div className="installer-actions">
            {files.map((file) => (
              <a
                className="installer-link"
                key={file.name}
                href={downloadUrl(version, file)}
                aria-label={`Download ${platformName} ${file.label} (${file.format})`}
              >
                <ArrowDownToLine size={15} aria-hidden="true" />
                {files.length > 1 ? file.label : 'Download'} <small>{file.format}</small>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="installer-links">
        <details className="install-notes">
          <summary>Installation notes</summary>
          <p>Windows SmartScreen and macOS Gatekeeper may warn about unsigned builds. The macOS download is for Apple Silicon Macs.</p>
        </details>
        <a href={releases} className="text-action">Release history <ArrowUpRight size={13} aria-hidden="true" /></a>
      </div>
    </div>
  )
}

function Wordmark() {
  return (
    <a href="#top" className="wordmark" aria-label="Compile home">
      <span className="wordmark-icon" aria-hidden="true">π</span>
      <span aria-hidden="true">comπle</span>
    </a>
  )
}

function LandingDialog({ title, variant, children, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={`landing-dialog landing-dialog--${variant}`}
      aria-labelledby="landing-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="landing-dialog-inner">
        <header className="landing-dialog-header">
          <h2 id="landing-dialog-title">{title}</h2>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={() => dialogRef.current.close()}>
            <X aria-hidden="true" size={21} />
          </button>
        </header>
        <div className="landing-dialog-body">{children}</div>
      </div>
    </dialog>
  )
}

function Landing() {
  const landingRef = useRef(null)
  const [dialog, setDialog] = useState(null)
  const [heroView, setHeroView] = useState('map')
  const [clientPlatform] = useState(suggestedPlatform)
  const directDownload = platforms.find(({ name, files }) => name === clientPlatform && files.length === 1)
  const workspaceModes = (
    <div className="workspace-modes" role="group" aria-label="Workspace preview">
      <button type="button" aria-pressed={heroView === 'map'} onClick={() => setHeroView('map')}><Box size={15} aria-hidden="true" /> Code map</button>
      <button type="button" aria-pressed={heroView === 'editor'} onClick={() => setHeroView('editor')}><Monitor size={15} aria-hidden="true" /> Desktop IDE</button>
    </div>
  )

  useEffect(() => {
    const hasScrollTimelines = CSS.supports('animation-timeline: view()')
      && CSS.supports('animation-range: entry 0% entry 70%')
      && CSS.supports('view-timeline-name: --capture')
    if (hasScrollTimelines) return
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.classList.add('scroll-arrived')
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 })

    landingRef.current.querySelectorAll('[data-scroll-motion]').forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  function openDocument(key, title, section) {
    setDialog({ title, html: documentMarkup(key, title, section) })
  }

  return (
    <div className="landing" id="top" ref={landingRef}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header page-width">
        <Wordmark />
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#gallery">Workspace</a>
          <button type="button" onClick={() => openDocument('extensions', 'Extensions')}>Extensions</button>
          <button type="button" onClick={() => openDocument('ai_agent', 'AI Agent')}>AI Agent</button>
          <button type="button" aria-haspopup="dialog" onClick={() => openDocument('documentation', 'Documentation')}>Docs</button>
        </nav>
        <a className="header-download" href="#download">
          Download <ArrowDownToLine size={15} aria-hidden="true" />
        </a>
      </header>

      <main id="main">
        <section className="landing-hero page-width" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="hero-title-block">
              <h1 id="hero-title">See how your <span>code connects.</span></h1>
              <span className="pi-signature">~π</span>
            </div>
            <p className="hero-description">
              A desktop IDE with an AI agent, a 3D codebase map, and step-by-step algorithm playback.
            </p>
            <div className="hero-actions">
              <a
                className="primary-action"
                href={directDownload ? downloadUrl(directDownload.version, directDownload.files[0]) : '#download'}
                aria-label={directDownload ? `Download for ${clientPlatform}` : 'Download Compile'}
              >
                <span className="hero-download-full">{directDownload ? `Download for ${clientPlatform}` : 'Download Compile'}</span>
                <span className="hero-download-short">Download</span>
                <ArrowDownToLine size={17} aria-hidden="true" />
              </a>
              <a className="text-action hero-map-link" href="#workspace-preview">
                Explore Compile <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="hero-workspace" id="workspace-preview" data-scroll-motion="workspace">
            <CodeMap switcher={workspaceModes} showEditor={heroView === 'editor'}>
              <figure className="workspace-capture">
                <div className="capture-viewport">
                  <div className="capture-motion">
                    <img src={previews[0].src} width={previews[0].width} height={previews[0].height} alt={previews[0].description} />
                  </div>
                </div>
                <figcaption>Compile’s desktop editor</figcaption>
                <button type="button" className="icon-button preview-enlarge" aria-label="Enlarge desktop screenshot" onClick={() => setDialog({ title: previews[0].name, image: previews[0] })}>
                  <Maximize size={16} aria-hidden="true" />
                </button>
              </figure>
            </CodeMap>
          </div>
        </section>

        <section className="product-tour page-width" id="gallery" aria-labelledby="tour-title">
          <div className="tour-heading">
            <h2 className="section-heading" id="tour-title">Inside the IDE</h2>
            <button type="button" className="text-action" onClick={() => setDialog({ title: 'Compile demo', video: true })}>
              <Play size={15} aria-hidden="true" /> Watch demo
            </button>
          </div>

          <nav className="gallery-index" aria-label="Jump to a Compile screenshot">
            {previews.map((item, index) => (
              <a key={item.src} href={`#compile-screenshot-${index + 1}`}>{item.name}</a>
            ))}
            <a className="gallery-skip" href="#trace">Skip to execution trace <ArrowRight size={14} aria-hidden="true" /></a>
          </nav>

          <div className="gallery-stack">
            {previews.map((item, index) => {
              const anchor = `compile-screenshot-${index + 1}`
              const stackPosition = { '--stack-index': index }
              return (
                <Fragment key={item.src}>
                  <span className="gallery-anchor" id={anchor} style={stackPosition} tabIndex={-1} />
                  <figure className="gallery-card" style={stackPosition}>
                    <div className="gallery-screen">
                      <img src={item.src} alt={item.description} width={item.width} height={item.height} loading="lazy" decoding="async" />
                    </div>
                    <figcaption>
                      <strong>{item.name}</strong>
                      <span>{item.description}</span>
                    </figcaption>
                    <button
                      type="button"
                      className="icon-button preview-enlarge"
                      aria-label={`Enlarge ${item.name} screenshot`}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(':focus-visible')) {
                          document.getElementById(anchor)?.scrollIntoView({ block: 'start', behavior: 'instant' })
                        }
                      }}
                      onClick={() => setDialog({ title: item.name, image: item })}
                    >
                      <Maximize size={16} aria-hidden="true" />
                    </button>
                  </figure>
                </Fragment>
              )
            })}
          </div>
        </section>

        <TraceStage />

        <section className="feature-section page-width" id="features" aria-labelledby="features-title">
          <div className="feature-heading">
            <h2 className="section-heading" id="features-title">What’s built in</h2>
            <button type="button" className="text-action" onClick={() => openDocument('documentation', 'Documentation')}>
              Read the documentation <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="feature-list" data-scroll-motion="features">
            {features.map(({ title, description, doc, docTitle }, index) => (
              <button type="button" className="feature-row" key={doc} style={{ '--arrival-order': index }} onClick={() => openDocument(doc, docTitle)}>
                <strong>{title}</strong>
                <span>{description}</span>
                <ArrowUpRight size={19} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        <section className="release-section page-width" id="download" aria-labelledby="release-title">
          <div className="release-heading">
            <h2 className="section-heading" id="release-title">Get Compile</h2>
            <p>Available for Windows, macOS, and Linux.</p>
            <span className="pi-signature release-signature">~π</span>
          </div>
          <DownloadPicker />
        </section>
      </main>

      <footer className="site-footer page-width">
        <div>
          <Wordmark />
          <p>© {new Date().getFullYear()} Compile IDE</p>
        </div>
        <nav className="footer-nav" aria-label="Company and support">
          {footerSections.map(([section, title]) => (
            <button type="button" key={section} onClick={() => openDocument('footer_section', title, section)}>
              {section}
            </button>
          ))}
        </nav>
      </footer>

      {dialog && (
        <LandingDialog title={dialog.title} variant={dialog.html ? 'document' : 'media'} onClose={() => setDialog(null)}>
          {dialog.html && <div className="document-copy" dangerouslySetInnerHTML={{ __html: dialog.html }} />}
          {dialog.image && <img src={dialog.image.src} alt={dialog.image.description} width={dialog.image.width} height={dialog.image.height} />}
          {dialog.video && (
            <video src="/compile.mp4" poster="/2.png" controls playsInline preload="metadata" aria-label="Compile product demo">
              <a href="/compile.mp4">Open the Compile demo video</a>
            </video>
          )}
        </LandingDialog>
      )}
    </div>
  )
}

export default Landing
