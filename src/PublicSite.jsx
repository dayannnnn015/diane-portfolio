import { useEffect, useRef, useState } from 'react'
import Lightbox from './Lightbox.jsx'
import PdfPages from './PdfPages.jsx'
import Carousel from './Carousel.jsx'
import { contactList } from './contacts.js'
import { calm, tilt, transition } from './motion.js'
import Icon from './Icon.jsx'
import ProjectArt from './ProjectArt.jsx'
import ThemePicker from './ThemePicker.jsx'
import { textFor } from './texts.js'
import { cleanUrl, fileUrl, isDemo, isPdfPath, siteName } from './data.js'
import { OWNER_PATH } from './config.js'

const jump = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })
}
const Jump = ({ to, ...rest }) => <a href={'#' + to} onClick={jump(to)} {...rest} />
const tagList = (tags) => (tags || '').split(',').map((s) => s.trim()).filter(Boolean)

function ProjectTile({ project }) {
  const url = cleanUrl(project.url || '')
  const Tag = url ? 'a' : 'div'
  return (
    <div className="tile-spot" {...tilt}><Tag className="tile" {...(url ? { href: url, target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {project.image_path
        ? <img className="tile-top" src={fileUrl(project.image_path)} alt="" loading="lazy" />
        : <ProjectArt className="tile-top" seed={project.id} />}
      <span className="tile-body">
        <strong>{project.title}</strong>
        {project.description && <span>{project.description}</span>}
        {tagList(project.tags).length > 0 && <span className="tags">{tagList(project.tags).map((x) => <em key={x}>{x}</em>)}</span>}
        {url && <span className="tile-link">{siteName(url)}<Icon name="open" size={18} /></span>}
      </span>
    </Tag></div>
  )
}

// Tiles shown before "See more". Fewer on phones, where they stack in one long column.
const firstCount = (id) => (id === 'certificates' || matchMedia('(max-width: 700px)').matches ? 3 : 6)

function TileSection({ id, title, items, text, children }) {
  const [all, setAll] = useState(false)
  const [first] = useState(() => firstCount(id))
  const grid = useRef(null)
  const focusNew = useRef(false)
  useEffect(() => {
    if (!focusNew.current) return
    focusNew.current = false
    grid.current.children[first]?.querySelector('a, button')?.focus({ preventScroll: true })
  }, [all])
  const toggle = () => {
    focusNew.current = !all
    transition(() => setAll(!all))
    if (all) document.getElementById(id).scrollIntoView()
  }
  return <section id={id} className="wrap block">
    <h2>{title}</h2>
    <div className="tiles" ref={grid}>{(all ? items : items.slice(0, first)).map(children)}</div>
    {items.length > first && <button className="btn quiet more" aria-expanded={all} onClick={toggle}>
      {all ? text('less_button') : `${text('more_button')} (${items.length - first})`}<Icon name={all ? 'up' : 'down'} /></button>}
  </section>
}

function CertificateTile({ cert, onOpen }) {
  const pdf = isPdfPath(cert.file_path)
  const src = fileUrl(cert.file_path)
  const Tag = cert.file_path ? 'button' : 'div'
  const open = () => onOpen({ src, pdf, title: cert.title, caption: [cert.title, cert.issuer, cert.year].filter(Boolean).join(', ') })
  return <div className="tile-spot" {...tilt}><Tag className="tile" {...(cert.file_path ? { type: 'button', onClick: open } : {})}>
    <span className="tile-top cert-top">
      {!cert.file_path ? <Icon name="award" size={72} />
        : pdf ? <PdfPages src={src} width={720} title={`First page of ${cert.title}`} />
          : <img src={src} alt="" loading="lazy" />}
    </span>
    <span className="tile-body">
      <strong>{cert.title}</strong>
      {(cert.issuer || cert.year) && <span>{[cert.issuer, cert.year].filter(Boolean).join(', ')}</span>}
      {cert.file_path && <span className="tile-link">Enlarge<Icon name="expand" size={18} /></span>}
    </span>
  </Tag></div>
}

// Appears after scrolling down and returns to the top of the page.
function ToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const check = () => setShow(scrollY > innerHeight * 0.7)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])
  return <button className={show ? 'to-top show' : 'to-top'} inert={!show} aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })}><Icon name="up" size={24} /></button>
}

// Which section the visitor is looking at, for the highlight in the menu.
function useCurrentSection(ids) {
  const [current, setCurrent] = useState(ids[0])
  const list = ids.join(' ')
  useEffect(() => {
    const check = () => {
      const found = list.split(' ').filter((id) => document.getElementById(id))
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0
      const passed = found.filter((id) => document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.4)
      setCurrent(atEnd ? found.at(-1) : passed.at(-1) || found[0])
    }
    check()
    addEventListener('scroll', check, { passive: true })
    addEventListener('resize', check)
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check) }
  }, [list])
  return current
}

export default function PublicSite({ content, look, toggleMode }) {
  const { mode } = look
  const { settings: s, photos, certificates } = content
  const projects = content.projects.filter((p) => p.published)
  const text = textFor(s)
  const contacts = contactList(s)
  const [large, setLarge] = useState(null)
  const [menu, setMenu] = useState(false)
  const details = (s.texts?.details || []).filter((d) => d.label && d.value)
  const hasAbout = Boolean(s.about || details.length || photos.length)
  const nav = [['about', text('about_title'), hasAbout], ['projects', text('projects_title'), projects.length], ['certificates', text('certificates_title'), certificates.length], ['resume', text('resume_title'), s.resume_path], ['contact', text('contact_title'), contacts.length]].filter((n) => n[2])
  const current = useCurrentSection(nav.map(([id]) => id))

  return <>
    {isDemo && <p className="demo-bar">Sample content. <a href={'#/' + OWNER_PATH}>Try the owner page</a></p>}
    <header className="top"><div className="wrap top-in">
      {nav.length > 0 && <button className="icon-btn menu-btn" aria-expanded={menu} aria-controls="sections" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} /></button>}
      <nav id="sections" className={menu ? 'open' : ''} aria-label="Sections" onClick={(e) => { if (e.target.closest('a')) setMenu(false) }}>{nav.map(([id, label]) => <Jump key={id} to={id} aria-current={id === current ? 'location' : undefined}>{label}</Jump>)}</nav>
      <span className="here" aria-hidden="true">{nav.find(([id]) => id === current)?.[1]}</span>
      <span className="top-tools"><ThemePicker look={look} /><button className="icon-btn mode-btn" onClick={toggleMode} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /></button></span>
    </div></header>
    <main>
      <div className="hero" id="about"><div className={'wrap hero-in' + (photos.length ? '' : ' alone')}>
        <div className="hero-text">
          <h1>{s.name.split(/\s+/).map((w, i) => <span key={i}><span style={{ '--i': i }}>{w}</span>{' '}</span>)}</h1>
          {s.headline && <p className="headline">{s.headline}</p>}
          {s.about && <p className="about-text">{s.about}</p>}
          {details.length > 0 && <dl className="facts">{details.map((d, i) => <div key={i}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
          <div className="actions">
            {projects.length > 0 && <Jump to="projects" className="btn on-band">{text('projects_button')}</Jump>}
            {s.resume_path && <Jump to="resume" className="btn on-band quiet">{text('resume_button')}</Jump>}
          </div>
        </div>
        {photos.length > 0 && <Carousel photos={photos} onOpen={setLarge} />}
      </div></div>

      {projects.length > 0 && <TileSection id="projects" title={text('projects_title')} items={projects} text={text}>{(p) => <ProjectTile key={p.id} project={p} />}</TileSection>}

      {certificates.length > 0 && <TileSection id="certificates" title={text('certificates_title')} items={certificates} text={text}>{(c) => <CertificateTile key={c.id} cert={c} onOpen={setLarge} />}</TileSection>}

      {s.resume_path && <section id="resume" className="wrap block"><div className="resume">
        <a className="paper" href={fileUrl(s.resume_path)} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
          <span className="sheet" /><span className="sheet" /><span className="sheet top-sheet"><b>{s.name}</b>{[90, 100, 72, 0, 100, 94, 60, 0, 100, 80].map((w, i) => <i key={i} style={{ width: w + '%' }} />)}</span>
        </a>
        <div className="resume-text"><h2>{text('resume_title')}</h2><p>{text('resume_text')}</p>
        <div className="actions">
          <a className="btn on-band" href={fileUrl(s.resume_path)} target="_blank" rel="noopener noreferrer">{text('open_button')}</a>
          <a className="btn on-band quiet" href={fileUrl(s.resume_path, `${s.name} resume.pdf`)} download={`${s.name} resume.pdf`}>{text('download_button')}</a>
        </div></div>
      </div></section>}

    </main>
    <footer id="contact" className="foot"><div className="wrap">
      {contacts.length > 0 && <div className="contact">
        <div><h2>{text('contact_title')}</h2>{text('contact_text') && <p>{text('contact_text')}</p>}</div>
        <ul>{contacts.map((c, i) => <li key={i}>
          <a href={c.href} {...(c.away ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            <Icon name={c.icon} /><span>{c.label}</span><b>{c.value}</b></a></li>)}</ul>
      </div>}
      <p className="sign">{text('footer') || `${s.name}, ${new Date().getFullYear()}`}</p>
    </div></footer>
    <ToTop />
    <Lightbox item={large} onClose={() => setLarge(null)} />
  </>
}
