import Carousel from './Carousel.jsx'
import Icon from './Icon.jsx'
import ThemePicker from './ThemePicker.jsx'
import { textFor } from './texts.js'
import { cleanUrl, fileUrl, isDemo, isPdfPath, siteName } from './data.js'
import { OWNER_PATH } from './config.js'

const jump = (id) => (e) => {
  e.preventDefault()
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
}
const Jump = ({ to, ...rest }) => <a href={'#' + to} onClick={jump(to)} {...rest} />
const tagList = (tags) => (tags || '').split(',').map((s) => s.trim()).filter(Boolean)

function ProjectTile({ project }) {
  const url = cleanUrl(project.url || '')
  const Tag = url ? 'a' : 'div'
  return (
    <Tag className="tile" {...(url ? { href: url, target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {project.image_path
        ? <img className="tile-top" src={fileUrl(project.image_path)} alt="" loading="lazy" />
        : <span className="tile-top tile-letter" aria-hidden="true">{project.title.slice(0, 1)}</span>}
      <span className="tile-body">
        <strong>{project.title}</strong>
        {project.description && <span>{project.description}</span>}
        {tagList(project.tags).length > 0 && <span className="tags">{tagList(project.tags).map((x) => <em key={x}>{x}</em>)}</span>}
        {url && <span className="tile-link">{siteName(url)}<Icon name="open" size={18} /></span>}
      </span>
    </Tag>
  )
}

function Certificate({ cert }) {
  const inside = <>
    {cert.file_path && !isPdfPath(cert.file_path)
      ? <img src={fileUrl(cert.file_path)} alt="" loading="lazy" />
      : <span className="cert-blank" aria-hidden="true">{isPdfPath(cert.file_path) ? 'PDF' : cert.title.slice(0, 1)}</span>}
    <span className="cert-text"><strong>{cert.title}</strong><span>{cert.issuer}</span></span>
    <span className="cert-year">{cert.year}</span>
    {cert.file_path && <Icon name="open" />}
  </>
  return <li>{cert.file_path
    ? <a className="cert" href={fileUrl(cert.file_path)} target="_blank" rel="noopener noreferrer">{inside}</a>
    : <div className="cert">{inside}</div>}</li>
}

export default function PublicSite({ content, look, toggleMode }) {
  const { mode } = look
  const { settings: s, photos, certificates } = content
  const projects = content.projects.filter((p) => p.published)
  const text = textFor(s)
  const social = (s.links || []).map(({ label, url }) => [label, cleanUrl(url || '')]).filter(([, url]) => url)
  const nav = [['projects', text('projects_title'), projects.length], ['certificates', text('certificates_title'), certificates.length], ['resume', text('resume_title'), s.resume_path], ['contact', text('contact_title'), s.email || social.length]].filter((n) => n[2])

  return <>
    {isDemo && <p className="demo-bar">Sample content. <a href={'#/' + OWNER_PATH}>Try the owner page</a></p>}
    <header className="top"><div className="wrap top-in">
      <nav aria-label="Sections">{nav.map(([id, label]) => <Jump key={id} to={id}>{label}</Jump>)}</nav>
      <span className="top-tools"><ThemePicker look={look} /><button className="icon-btn mode-btn" onClick={toggleMode} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /></button></span>
    </div></header>
    <main>
      <div className="hero"><div className={'wrap hero-in' + (photos.length ? '' : ' alone')}>
        <div className="hero-text">
          <h1>{s.name}</h1>
          {s.headline && <p className="headline">{s.headline}</p>}
          {s.about && <p className="about">{s.about}</p>}
          <div className="actions">
            {projects.length > 0 && <Jump to="projects" className="btn on-band">{text('projects_button')}</Jump>}
            {s.resume_path && <Jump to="resume" className="btn on-band quiet">{text('resume_button')}</Jump>}
          </div>
        </div>
        {photos.length > 0 && <Carousel photos={photos} />}
      </div></div>

      {projects.length > 0 && <section id="projects" className="wrap block">
        <h2>{text('projects_title')}</h2>
        <div className="tiles">{projects.map((p) => <ProjectTile key={p.id} project={p} />)}</div>
      </section>}

      {certificates.length > 0 && <section id="certificates" className="wrap block">
        <h2>{text('certificates_title')}</h2>
        <ul className="certs">{certificates.map((c) => <Certificate key={c.id} cert={c} />)}</ul>
      </section>}

      {s.resume_path && <section id="resume" className="wrap block"><div className="resume">
        <div><h2>{text('resume_title')}</h2><p>{text('resume_text')}</p></div>
        <div className="actions">
          <a className="btn on-band" href={fileUrl(s.resume_path)} target="_blank" rel="noopener noreferrer">{text('open_button')}</a>
          <a className="btn on-band quiet" href={fileUrl(s.resume_path, `${s.name} resume.pdf`)} download={`${s.name} resume.pdf`}>{text('download_button')}</a>
        </div>
      </div></section>}

      {(s.email || social.length > 0) && <section id="contact" className="wrap block contact">
        <h2>{text('contact_title')}</h2>
        {text('contact_text') && <p>{text('contact_text')}</p>}
        {s.email && <a className="mail" href={'mailto:' + s.email}>{s.email}</a>}
        {social.length > 0 && <p className="social">{social.map(([label, url], i) => <a key={i} href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}</p>}
      </section>}
    </main>
    <footer className="wrap foot">{text('footer') || `${s.name}, ${new Date().getFullYear()}`}</footer>
  </>
}
