import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUpRight, Blocks, Code2, Maximize, Play, ScanLine, X } from 'lucide-react'
import docxContent from '../assets/docxContent.json'
import PiStudy from './PiStudy'
import '../App.css'

const releases = 'https://github.com/iamkartik0704/compile/releases'

const platforms = [
  {
    name: 'Windows',
    version: '2.0.0',
    files: [{ label: 'Installer', format: '.exe', name: 'compile-setup-2.0.0.exe' }],
  },
  {
    name: 'macOS',
    version: '1.1.17',
    files: [{ label: 'Apple Silicon', format: '.zip', name: 'compile-macos-14-arm64.zip' }],
  },
  {
    name: 'Linux',
    version: '2.0.0',
    files: [
      { label: 'Debian / Ubuntu', format: '.deb', name: 'compile-linux-amd64-2.0.0.deb' },
      { label: 'Portable', format: '.tar.gz', name: 'compile-linux-amd64-2.0.0.tar.gz' },
    ],
  },
]

const previews = [
  { name: 'Editor', src: '/2.png', width: 1920, height: 1128, description: 'Review a proposed AI edit alongside your code.' },
  { name: 'Code map', src: '/3.png', width: 1920, height: 1128, description: 'Trace how your project files connect in the codebase visualizer.' },
  { name: 'Extensions', src: '/5.png', width: 1920, height: 1128, description: 'Browse the extensions marketplace from the editor.' },
  { name: 'Code walkthrough', src: '/1.png', width: 1914, height: 1193, description: 'Step through a C++ algorithm and see how its variables change.' },
  { name: 'Context', src: '/4.png', width: 1920, height: 1128, description: 'Preview the code context the agent sends to its model.' },
]

const features = [
  {
    icon: Code2,
    title: 'A full desktop editor',
    description: 'Edit across tabs and split panes, run commands in the integrated terminal, and manage changes with built-in Git tools.',
    label: 'Explore editor features',
    doc: 'features_compile',
    docTitle: 'Features',
  },
  {
    icon: ScanLine,
    title: 'AI that sees the project',
    description: 'Ask the agent about your codebase, work with your preferred model, and review changes directly in the editor.',
    label: 'Meet the AI agent',
    doc: 'ai_agent',
    docTitle: 'AI Agent',
  },
  {
    icon: Blocks,
    title: 'An editor you can extend',
    description: 'Find language support, formatters, themes, and tools in the built-in extensions marketplace.',
    label: 'Browse extension guides',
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

function extractSection(html, name) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const elements = Array.from(doc.body.children)
  const heading = new RegExp(`^\\d+\\.\\s*${name}`, 'i')
  const nextHeading = /^(?:\d+\.\s*|Part )/i
  const start = elements.findIndex((element) =>
    element.matches('p') && heading.test(element.querySelector('strong')?.textContent.trim())
  )

  if (start === -1) return html

  const content = elements.slice(start + 1)
  const end = content.findIndex((element) =>
    element.matches('p') && nextHeading.test(element.querySelector('strong')?.textContent.trim())
  )
  return (end === -1 ? content : content.slice(0, end)).map((element) => element.outerHTML).join('') || html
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
  const [preview, setPreview] = useState(previews[0])
  const [dialog, setDialog] = useState(null)

  function openDocument(key, title, section) {
    const html = docxContent[key]
    setDialog({ title, html: section ? extractSection(html, section) : html })
  }

  return (
    <div className="landing" id="top">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header page-width">
        <Wordmark />
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <button type="button" onClick={() => openDocument('extensions', 'Extensions')}>Extensions</button>
          <button type="button" onClick={() => openDocument('ai_agent', 'AI Agent')}>AI Agent</button>
          <button type="button" onClick={() => openDocument('documentation', 'Documentation')}>Documentation</button>
        </nav>
        <a className="header-download" href="#download">
          Download <ArrowDownToLine size={15} aria-hidden="true" />
        </a>
      </header>

      <main id="main">
        <section className="landing-hero page-width" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-category">The desktop IDE</p>
            <h1 id="hero-title">Make room<br /><em>for good code.</em></h1>
            <p className="hero-description">
              Write and run code, ask an AI agent about your project, and add extensions for the tools you use.
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#download">
                Get Compile <ArrowDownToLine size={17} aria-hidden="true" />
              </a>
              <a className="text-action" href="#gallery">
                Tour the editor <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <PiStudy />
        </section>

        <section className="product-tour page-width" id="gallery" aria-labelledby="tour-title">
          <div className="tour-heading">
            <h2 className="section-heading" id="tour-title">Inside the editor</h2>
            <button type="button" className="text-action" onClick={() => setDialog({ title: 'Compile demo', video: true })}>
              <Play size={15} aria-hidden="true" /> Watch demo
            </button>
          </div>

          <figure className="tour-figure">
            <div className="preview-toolbar">
              <div className="preview-controls" role="group" aria-label="Editor screenshots">
                {previews.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    aria-pressed={preview === item}
                    onClick={() => setPreview(item)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <button type="button" className="icon-button preview-enlarge" aria-label="Enlarge screenshot" onClick={() => setDialog({ title: preview.name, image: preview })}>
                <Maximize size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="preview-screen">
              <img src={preview.src} alt={preview.description} width={preview.width} height={preview.height} />
            </div>
            <figcaption aria-live="polite">
              {preview.description}
            </figcaption>
          </figure>
        </section>

        <section className="feature-section page-width" id="features" aria-labelledby="features-title">
          <div className="feature-intro">
            <h2 className="section-heading" id="features-title">Your project,<br /><em>in one place.</em></h2>
            <button type="button" className="text-action" onClick={() => openDocument('documentation', 'Documentation')}>
              Read the documentation <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="feature-list">
            {features.map(({ icon: Icon, title, description, label, doc, docTitle }) => (
              <article className="feature-row" key={doc}>
                <Icon className="feature-icon" size={25} strokeWidth={1.55} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <button type="button" className="text-action" onClick={() => openDocument(doc, docTitle)}>
                    {label} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="download-section" id="download" aria-labelledby="download-title">
          <div className="download-layout page-width">
            <div className="download-intro">
              <h2 className="section-heading" id="download-title">Get Compile</h2>
              <p>Choose a build for your machine.</p>
              <a href={releases} className="text-action">
                All releases on GitHub <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>

            <div className="platform-list">
              {platforms.map(({ name, version, files }) => (
                <div className="platform-row" key={name}>
                  <div className="platform-name">
                    <h3>{name}</h3>
                    <span>v{version}</span>
                  </div>
                  <div className="platform-files">
                    {files.map((file) => (
                      <a
                        key={file.name}
                        href={`${releases}/download/v${version}/${file.name}`}
                        aria-label={`Download ${name} ${file.label} (${file.format})`}
                      >
                        <span>{file.label} <small>{file.format}</small></span>
                        <ArrowDownToLine size={16} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
              <details className="install-notes">
                <summary>Installation notes</summary>
                <p>Windows SmartScreen and macOS Gatekeeper may warn about unsigned builds. The macOS download is for Apple Silicon Macs.</p>
              </details>
            </div>
          </div>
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
