import { useEffect, useRef, useState } from 'react'
import Lightbox from './Lightbox.jsx'
import PhotoRing from './PhotoRing.jsx'
import { contactList } from './contacts.js'
import { calm, tilt, transition } from './motion.js'
import Icon from './Icon.jsx'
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
        : <span className="tile-top tile-letter" aria-hidden="true">{project.title.slice(0, 1)}</span>}
      <span className="tile-body">
        <strong>{project.title}</strong>
        {project.description && <span>{project.description}</span>}
        {tagList(project.tags).length > 0 && <span className="tags">{tagList(project.tags).map((x) => <em key={x}>{x}</em>)}</span>}
        {url && <span className="tile-link">{siteName(url)}<Icon name="open" size={18} /></span>}
      </span>
    </Tag></div>
  )
}

const FIRST = 6 // projects shown before "See more"

function Projects({ projects, text }) {
  const [all, setAll] = useState(false)
  const grid = useRef(null)
  const focusNew = useRef(false)
  useEffect(() => {
    if (!focusNew.current) return
    focusNew.current = false
    grid.current.children[FIRST]?.querySelector('a')?.focus({ preventScroll: true })
  }, [all])
  const toggle = () => {
    focusNew.current = !all
    transition(() => setAll(!all))
    if (all) document.getElementById('projects').scrollIntoView()
  }
  return <section id="projects" className="wrap block">
    <h2>{text('projects_title')}</h2>
    <div className="tiles" ref={grid}>{(all ? projects : projects.slice(0, FIRST)).map((p) => <ProjectTile key={p.id} project={p} />)}</div>
    {projects.length > FIRST && <button className="btn quiet more" aria-expanded={all} onClick={toggle}>
      {all ? text('less_button') : `${text('more_button')} (${projects.length - FIRST})`}<Icon name={all ? 'up' : 'down'} /></button>}
  </section>
}

function Certificate({ cert, onOpen }) {
  const pdf = isPdfPath(cert.file_path)
  const src = fileUrl(cert.file_path)
  const inside = <>
    {cert.file_path && !pdf
      ? <img src={src} alt="" loading="lazy" />
      : <span className="cert-blank" aria-hidden="true">{pdf ? 'PDF' : cert.title.slice(0, 1)}</span>}
    <span className="cert-text"><strong>{cert.title}</strong><span>{cert.issuer}</span></span>
    <span className="cert-year">{cert.year}</span>
    {cert.file_path && <Icon name="expand" />}
  </>
  const open = (e) => {
    // Phones cannot show a PDF inside a page, so there the link opens it in its own tab.
    if (e.ctrlKey || e.metaKey || e.shiftKey || (pdf && matchMedia('(pointer: coarse)').matches)) return
    e.preventDefault()
    onOpen({ src, pdf, title: cert.title, caption: [cert.title, cert.issuer, cert.year].filter(Boolean).join(', ') })
  }
  return <li>{cert.file_path
    ? <a className="cert" href={src} target="_blank" rel="noopener noreferrer" onClick={open}>{inside}</a>
    : <div className="cert">{inside}</div>}</li>
}

export default function PublicSite({ content, look, toggleMode }) {
  const { mode } = look
  const { settings: s, photos, certificates } = content
  const projects = content.projects.filter((p) => p.published)
  const text = textFor(s)
  const contacts = contactList(s)
  const [large, setLarge] = useState(null)
  const nav = [['projects', text('projects_title'), projects.length], ['certificates', text('certificates_title'), certificates.length], ['resume', text('resume_title'), s.resume_path], ['contact', text('contact_title'), s.email || contacts.length]].filter((n) => n[2])

  return <>
    {isDemo && <p className="demo-bar">Sample content. <a href={'#/' + OWNER_PATH}>Try the owner page</a></p>}
    <header className="top"><div className="wrap top-in">
      <nav aria-label="Sections">{nav.map(([id, label]) => <Jump key={id} to={id}>{label}</Jump>)}</nav>
      <span className="top-tools"><ThemePicker look={look} /><button className="icon-btn mode-btn" onClick={toggleMode} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /></button></span>
    </div></header>
    <main>
      <div className="hero"><div className={'wrap hero-in' + (photos.length ? '' : ' alone')}>
        <div className="hero-text">
          <h1>{s.name.split(/\s+/).map((w, i) => <span key={i}><span style={{ '--i': i }}>{w}</span>{' '}</span>)}</h1>
          {s.headline && <p className="headline">{s.headline}</p>}
          {s.about && <p className="about">{s.about}</p>}
          <div className="actions">
            {projects.length > 0 && <Jump to="projects" className="btn on-band">{text('projects_button')}</Jump>}
            {s.resume_path && <Jump to="resume" className="btn on-band quiet">{text('resume_button')}</Jump>}
          </div>
        </div>
        {photos.length > 0 && <PhotoRing photos={photos} />}
      </div></div>

      {projects.length > 0 && <Projects projects={projects} text={text} />}

      {certificates.length > 0 && <section id="certificates" className="wrap block">
        <h2>{text('certificates_title')}</h2>
        <ul className="certs">{certificates.map((c) => <Certificate key={c.id} cert={c} onOpen={setLarge} />)}</ul>
      </section>}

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
      {(s.email || contacts.length > 0) && <div className="contact">
        <div><h2>{text('contact_title')}</h2>
          {text('contact_text') && <p>{text('contact_text')}</p>}
          {s.email && <a className="mail" href={'mailto:' + s.email}><Icon name="mail" size={28} />{s.email}</a>}</div>
        {contacts.length > 0 && <ul>{contacts.map((c, i) => <li key={i}>
          <a href={c.href} {...(c.away ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><Icon name={c.icon} size={24} />{c.label}</a></li>)}</ul>}
      </div>}
      <p className="sign">{text('footer') || `${s.name}, ${new Date().getFullYear()}`}</p>
    </div></footer>
    <Lightbox item={large} onClose={() => setLarge(null)} />
  </>
}
