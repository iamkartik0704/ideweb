import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Box, Maximize, Monitor, Play, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { footer_section as footerHtml } from '../assets/docxContent.json'
import architectureDoc from '../content/docs/architecture.md?raw'
import featuresDoc from '../content/docs/features.md?raw'
import agentDoc from '../content/docs/ai-agent.md?raw'
import extensionsDoc from '../content/docs/extensions.md?raw'
import '../App.css'
import CodeMap from './CodeMap'
import LampIntro from './LampIntro'
import TraceStage from './TraceStage'
import './LandingStudio.css'

const releases = 'https://github.com/iamkartik0704/compile/releases'
const releaseVersion = '2.0.7'
const releaseTag = `v${releaseVersion}`
const releaseNotes = `${releases}/tag/${releaseTag}`

const demoVideo = {
  src: '/compile.mp4',
  poster: '/compile-demo-poster.webp',
  width: 1920,
  height: 1080,
  label: 'comπle product demo',
  preload: 'auto',
}

const installGuideVideo = {
  src: '/compile-install-guide.mp4',
  poster: '/compile-install-guide-poster.webp',
  width: 1080,
  height: 1920,
  label: 'comπle installation guide',
  preload: 'metadata',
}

const documents = {
  documentation: architectureDoc,
  features_compile: featuresDoc,
  ai_agent: agentDoc,
  extensions: extensionsDoc,
}

const documentComponents = { h2: 'h3' }

const platforms = [
  {
    name: 'Windows',
    details: 'Windows x64',
    signingNotice: 'Unsigned installer. Windows SmartScreen may warn or block installation.',
    notes: 'Use the x64 installer and follow your device’s security policy.',
    files: [{ label: 'Installer', format: '.exe', name: `compile-setup-${releaseVersion}.exe` }],
  },
  {
    name: 'macOS',
    details: 'macOS 13 or later',
    signingNotice: 'Ad hoc signed. Apple has not notarized these builds.',
    notes: 'Check Apple menu → About This Mac to choose Apple Silicon or Intel. Unzip the download and move Compile.app into Applications. Follow your device’s security policy.',
    files: [
      { label: 'Apple Silicon', format: '.zip', name: `compile-macos-arm64-${releaseVersion}.zip` },
      { label: 'Intel', format: '.zip', name: `compile-macos-amd64-${releaseVersion}.zip` },
    ],
  },
  {
    name: 'Linux',
    details: 'Linux x64',
    notes: 'Use the .deb on Debian-based systems that provide GTK 4 and WebKitGTK 6.0. The portable archive also requires those system libraries.',
    files: [
      { label: 'Debian / Ubuntu', format: '.deb', name: `compile-linux-amd64-${releaseVersion}.deb` },
      { label: 'Portable', format: '.tar.gz', name: `compile-linux-amd64-${releaseVersion}.tar.gz` },
    ],
  },
]

const previews = [
  // New captures are cropped from comπle's own public/compile.mp4 demo (00:08, 00:34, 00:25).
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
    description: 'Ask about your codebase, review proposed edits, and verify workspace tasks with local Docker.',
    doc: 'ai_agent',
    docTitle: 'AI Agent',
  },
  {
    title: 'Built-in tools and themes',
    description: 'Enable language support, formatters, and themes from the Extensions panel.',
    doc: 'extensions',
    docTitle: 'Extensions',
  },
]

const footerSections = [
  ['About', 'About Compile'],
  ['Careers', 'Careers'],
  ['Contact', 'Contact'],
  ['Support', 'Support'],
  ['Press', 'Press'],
  ['Privacy', 'Privacy'],
  ['Terms', 'Terms of Service'],
  ['Legal', 'Legal'],
  ['Sitemap', 'Sitemap'],
]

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

function footerMarkup(title, section) {
  const doc = new DOMParser().parseFromString(footerHtml, 'text/html')
  extractSection(doc, section)

  if (doc.body.firstElementChild?.textContent.trim() === title) {
    doc.body.firstElementChild.remove()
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

function downloadUrl(fileName) {
  return `${releases}/download/${releaseTag}/${fileName}`
}

function DownloadPicker({ onWatchGuide }) {
  const [platformName, setPlatformName] = useState(() => suggestedPlatform() ?? 'Windows')
  const { details, notes, files, signingNotice } = platforms.find(({ name }) => name === platformName)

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
            <strong>comπle v{releaseVersion}</strong>
            <span>{details}</span>
            {signingNotice && <small className="signing-notice">{signingNotice}</small>}
          </div>
          <div className="installer-actions">
            {files.map((file) => (
              <a
                className="installer-link"
                key={file.name}
                href={downloadUrl(file.name)}
                aria-label={`Download ${platformName} ${file.label} (${file.format})`}
              >
                <ArrowDownToLine size={15} aria-hidden="true" />
                {files.length > 1 ? file.label : 'Download'} <small>{file.format}</small>
              </a>
            ))}
          </div>
        </div>
      </div>
      <button type="button" className="install-guide-trigger" aria-haspopup="dialog" onClick={onWatchGuide}>
        <Play size={16} aria-hidden="true" />
        <span>Watch the installation guide</span>
        <span className="install-guide-duration">35 sec</span>
      </button>
      <div className="installer-links">
        <details className="install-notes">
          <summary>Installation notes</summary>
          <p>{notes}</p>
          <p><a href={downloadUrl('SHA256SUMS.txt')}>Published SHA-256 checksums</a></p>
        </details>
        <div className="release-links">
          <a href={releaseNotes} className="text-action">Release notes <ArrowUpRight size={13} aria-hidden="true" /></a>
          <a href={releases} className="text-action">Older versions <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  )
}

function Wordmark() {
  return (
    <a href="#top" className="wordmark" aria-label="comπle home">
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
  const headingRef = useRef(null)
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

  function openDocument(key, title) {
    setDialog({ title, markdown: documents[key] })
  }

  function enterSite() {
    headingRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="landing" id="top" ref={landingRef}>
      <LampIntro onEnter={enterSite} />
      <div className="page-scroll-progress" aria-hidden="true" />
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
              <h1 id="hero-title" ref={headingRef} tabIndex={-1}>See how your <span>code connects.</span></h1>
              <span className="pi-signature">~π</span>
            </div>
            <p className="hero-description">
              comπle is a desktop IDE from Compile, with an AI agent, a 3D codebase map, and step-by-step algorithm playback.
            </p>
            <div className="hero-actions">
              <a
                className="primary-action"
                href={directDownload ? downloadUrl(directDownload.files[0].name) : '#download'}
                aria-label={directDownload ? `Download for ${clientPlatform}` : 'Download comπle'}
              >
                <span className="hero-download-full">{directDownload ? `Download for ${clientPlatform}` : 'Download comπle'}</span>
                <span className="hero-download-short">Download</span>
                <ArrowDownToLine size={17} aria-hidden="true" />
              </a>
              <a className="text-action hero-map-link" href="#workspace-preview">
                Explore comπle <ArrowRight size={15} aria-hidden="true" />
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
                <figcaption>comπle’s desktop editor</figcaption>
                <button type="button" className="icon-button preview-enlarge" aria-label="Enlarge desktop screenshot" onClick={() => setDialog({ title: previews[0].name, image: previews[0] })}>
                  <Maximize size={16} aria-hidden="true" />
                </button>
              </figure>
            </CodeMap>
          </div>
        </section>

        <section className="product-tour page-width" id="gallery" aria-labelledby="tour-title">
          <div className="tour-heading" data-scroll-motion="heading">
            <h2 className="section-heading" id="tour-title">Inside the IDE</h2>
            <button type="button" className="text-action" onClick={() => setDialog({ title: 'comπle demo', video: demoVideo })}>
              <Play size={15} aria-hidden="true" /> Watch demo
            </button>
          </div>

          <nav className="gallery-index" aria-label="Jump to a comπle screenshot">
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
                  <figure className="gallery-card" style={stackPosition} data-scroll-motion="capture">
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
          <div className="feature-heading" data-scroll-motion="heading">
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
          <div className="release-heading" data-scroll-motion="heading">
            <h2 className="section-heading" id="release-title">Get comπle</h2>
            <p>In v{releaseVersion}, Git and Docker run in the background during Windows AI workspace tests, so results reach the editor without console windows flashing.</p>
            <span className="pi-signature release-signature">~π</span>
          </div>
          <DownloadPicker onWatchGuide={() => setDialog({
            title: 'Installation guide',
            variant: 'portrait-video',
            video: installGuideVideo,
          })} />
        </section>
      </main>

      <footer className="site-footer page-width">
        <div>
          <Wordmark />
          <p>© {new Date().getFullYear()} Compile</p>
        </div>
        <nav className="footer-nav" aria-label="Company and support">
          {footerSections.map(([section, title]) => (
            <button type="button" key={section} onClick={() => setDialog({ title, html: footerMarkup(title, section) })}>
              {section}
            </button>
          ))}
        </nav>
      </footer>

      {dialog && (
        <LandingDialog title={dialog.title} variant={dialog.variant ?? (dialog.markdown || dialog.html ? 'document' : 'media')} onClose={() => setDialog(null)}>
          {dialog.markdown && (
            <div className="document-copy">
              <ReactMarkdown components={documentComponents}>{dialog.markdown}</ReactMarkdown>
            </div>
          )}
          {dialog.html && <div className="document-copy" dangerouslySetInnerHTML={{ __html: dialog.html }} />}
          {dialog.image && <img src={dialog.image.src} alt={dialog.image.description} width={dialog.image.width} height={dialog.image.height} />}
          {dialog.video && (
            <video
              src={dialog.video.src}
              poster={dialog.video.poster}
              width={dialog.video.width}
              height={dialog.video.height}
              autoPlay
              muted
              playsInline
              controls
              preload={dialog.video.preload}
              aria-label={dialog.video.label}
            >
              <a href={dialog.video.src}>Open the {dialog.video.label} video</a>
            </video>
          )}
        </LandingDialog>
      )}
    </div>
  )
}

export default Landing
