import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { calm, transition } from './motion.js'
import { SOCIALS, cleanPhone, findLink, kindOf } from './contacts.js'
import { TEXTS } from './texts.js'
import PdfPages from './PdfPages.jsx'
import ProjectArt from './ProjectArt.jsx'
import { DeskSkeleton } from './Skeleton.jsx'
import ThemePicker, { FontChoices, ThemeChoices } from './ThemePicker.jsx'
import {
  changePassword, cleanUrl, currentOwner, deleteRow, fileUrl, isDemo, isPdfPath,
  removeFile, saveOrder, saveRow, saveSettings, signIn, signOut, siteName, uploadFile,
} from './data.js'

const IMAGES = 'image/jpeg,image/png,image/webp'
const FILES = IMAGES + ',application/pdf'

function Field({ label, hint, area, ...props }) {
  const Tag = area ? 'textarea' : 'input'
  return <label className="field"><span>{label}</span><Tag {...props} />{hint && <small>{hint}</small>}</label>
}

function DeleteButton({ onDelete, busy }) {
  const [asking, setAsking] = useState(false)
  if (!asking) return <button type="button" className="btn small quiet" onClick={() => setAsking(true)}>Delete</button>
  return <span className="ask">Delete for good?
    <button type="button" className="btn small danger" disabled={busy} onClick={onDelete}>Delete</button>
    <button type="button" className="btn small quiet" onClick={() => setAsking(false)}>Keep</button></span>
}

// The sign in screen is a door. Signing in swings it open, signing out swings it shut.
function Door({ onDone, opening, look }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true); setError('')
    try { await signIn(form.get('email'), form.get('password')); await onDone() } catch (err) { setError(err.message); setBusy(false) }
  }
  return <div className={opening ? 'doorway opening' : 'doorway'} inert={opening}>
    <div className="door">
      <span className={busy || opening ? 'knob turned' : 'knob'} aria-hidden="true" />
      <div className="door-tools"><ThemePicker look={look} /></div>
      <main className="door-panel">
        <h1>{isDemo ? 'Owner page' : 'Welcome back, Diane'}</h1>
        {isDemo && <p>This is demo mode, so there is no password. Changes disappear when the page reloads.</p>}
        <form onSubmit={submit}>
          {!isDemo && <><Field label="Email" name="email" type="email" autoComplete="username" required />
            <Field label="Password" name="password" type="password" autoComplete="current-password" required /></>}
          <p className="error" role="alert">{error}</p>
          <button className="btn on-band" disabled={busy}>{isDemo ? 'Open the demo editor' : busy ? 'Signing in' : 'Sign in'}</button>
        </form>
        <a href="#/">Back to the site</a>
      </main>
    </div>
  </div>
}

const TABS = { Overview: 'home', Profile: 'user', Photos: 'image', Projects: 'grid', Certificates: 'award', Resume: 'file', 'Site text': 'text', Preferences: 'palette' }

export default function Owner({ content, reload, look, toggleMode }) {
  const { mode } = look
  const [allowed, setAllowed] = useState(null)
  const [opening, setOpening] = useState(false)
  const [tab, setTab] = useState('Overview')
  const [draft, setDraft] = useState(null)
  const [version, setVersion] = useState(0)
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)
  const timer = useRef()

  useEffect(() => { currentOwner().then(setAllowed, () => setAllowed(false)) }, [])

  // Inside the editor she always sees the site's saved look, so any trial look from the public side is dropped.
  useEffect(() => {
    if (allowed && (look.chosen.theme || look.chosen.font)) look.choose({ theme: null, font: null })
  }, [allowed])

  // Runs one change, refreshes the content, and reports what happened.
  const run = async (work, done) => {
    clearTimeout(timer.current)
    setBusy(true); setNote(null)
    let ok = false
    try { await work(); await reload(); setVersion((v) => v + 1); setNote({ text: done }); ok = true } catch (e) { setNote({ text: e.message || 'That did not save. Try again.', bad: true }) }
    setBusy(false)
    if (ok) timer.current = setTimeout(() => setNote(null), 4000)
    return ok
  }
  const show = (next, item = null) => { setDraft(item); transition(() => setTab(next)); scrollTo(0, 0) }
  const enter = async () => {
    await reload()
    setTab('Overview')
    setAllowed(true)
    if (calm()) return
    setOpening(true)
    setTimeout(() => setOpening(false), 1150)
  }

  if (allowed === null) return <DeskSkeleton />
  const shared = { content, run, busy }
  const counts = { Photos: content.photos.length, Projects: content.projects.length, Certificates: content.certificates.length }
  return <>
    {allowed && <div className="desk">
      <header className="side">
        <strong>{content.settings.name}</strong>
        <nav aria-label="Editor sections">{Object.entries(TABS).map(([t, icon]) =>
          <button key={t} aria-current={t === tab ? 'page' : undefined} onClick={() => show(t)}><Icon name={icon} />{t}{counts[t] > 0 && <span className="count">{counts[t]}</span>}</button>)}</nav>
        <div className="side-foot">
          <a href="#/"><Icon name="open" /><span>View site</span></a>
          <button onClick={toggleMode}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /><span>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</span></button>
          <button onClick={async () => { await signOut(); setAllowed(false) }}><Icon name="left" /><span>Sign out</span></button>
        </div>
      </header>
      <main className="editor">
        {isDemo && <p className="demo">Demo mode. Changes disappear when the page reloads.</p>}
        {tab === 'Overview' && <Overview {...shared} show={show} version={version} />}
        {tab === 'Profile' && <Profile {...shared} />}
        {tab === 'Photos' && <Photos {...shared} />}
        {tab === 'Projects' && <Items key="projects" {...shared} table="projects" draft={draft} />}
        {tab === 'Certificates' && <Items key="certificates" {...shared} table="certificates" />}
        {tab === 'Resume' && <Resume {...shared} />}
        {tab === 'Site text' && <SiteText {...shared} />}
        {tab === 'Preferences' && <Preferences {...shared} look={look} />}
      </main>
    </div>}
    {(!allowed || opening) && <Door onDone={enter} opening={opening} look={look} />}
    <div className="toast-area" role="status">{note && <p className={note.bad ? 'toast bad' : 'toast'}>{note.text}</p>}</div>
  </>
}

// The real public site, shrunk to fit. It refreshes after each saved change.
function MiniSite({ version }) {
  const box = useRef(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1280))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  return <a ref={box} className="mini" href="#/" aria-label="View site">
    <iframe key={version} src={location.pathname + '?preview'} style={{ transform: `scale(${scale})` }} title="Preview of the public site" tabIndex={-1} inert /></a>
}

function Overview({ content, show, version }) {
  const { settings: s, photos, projects, certificates } = content
  const [error, setError] = useState('')
  const steps = [
    ['Add your role or course', s.headline, 'Profile'], ['Write your About me', s.about, 'Profile'],
    ['Add an email or a link', s.email || s.links?.length, 'Profile'], ['Add two or more photos for the carousel', photos.length > 1, 'Photos'],
    ['Add a project', projects.length, 'Projects'], ['Add a certificate', certificates.length, 'Certificates'], ['Upload your resume', s.resume_path, 'Resume'],
  ]
  const left = steps.filter(([, done]) => !done)
  const quickAdd = (e) => {
    e.preventDefault()
    const url = cleanUrl(new FormData(e.currentTarget).get('url'))
    if (!url) return setError('Paste a full web address, such as https://example.com')
    show('Projects', { url })
  }
  return <div className="overview">
    <h1>Hello, {s.name.split(' ')[0]}</h1>
    <form className="quick" onSubmit={quickAdd}>
      <Field label="Add a project" name="url" placeholder="Paste the project URL" inputMode="url" />
      <button className="btn">Continue</button>
      <p className="error" role="alert">{error}</p>
    </form>
    <div className={isDemo ? 'overview-cols one' : 'overview-cols'}>
      <section><h2>{left.length ? 'Finish your site' : 'Your site is complete'}</h2>
        <p className="muted">{left.length ? `${steps.length - left.length} of ${steps.length} done` : 'Every section has something in it.'}</p>
        <div className="meter" aria-hidden="true"><i style={{ width: `${((steps.length - left.length) / steps.length) * 100}%` }} /></div>
        <ul className="todo">{left.map(([label, , to]) => <li key={label}><button onClick={() => show(to)}>{label}<Icon name="right" /></button></li>)}</ul>
      </section>
      {!isDemo && <section><h2>What visitors see</h2>
        <MiniSite version={version} /></section>}
    </div>
  </div>
}

function Profile({ content: { settings: s }, run, busy }) {
  const [error, setError] = useState('')
  const [links, setLinks] = useState(() => (s.links || []).filter((l) => !kindOf(l)).map((l) => ({ ...l, key: crypto.randomUUID() })))
  const [details, setDetails] = useState(() => (s.texts?.details?.length ? s.texts.details : ['School', 'Course', 'Skills'].map((label) => ({ label, value: '' }))).map((d) => ({ ...d, key: crypto.randomUUID() })))
  const changeDetail = (key, patch) => setDetails(details.map((d) => (d.key === key ? { ...d, ...patch } : d)))
  const change = (key, patch) => setLinks(links.map((l) => (l.key === key ? { ...l, ...patch } : l)))
  const submit = (e) => {
    e.preventDefault()
    const v = {}
    v.texts = { ...s.texts, details: details.map((d) => ({ label: d.label.trim(), value: d.value.trim() })).filter((d) => d.label && d.value) }
    for (const key of ['name', 'headline', 'about', 'email']) v[key] = new FormData(e.currentTarget).get(key).trim()
    const form = new FormData(e.currentTarget)
    v.links = []
    const phone = form.get('phone').trim()
    if (phone) {
      if (!cleanPhone(phone)) return setError('The contact number should have 7 to 15 digits, such as 0917 123 4567.')
      v.links.push({ kind: 'phone', label: 'Contact number', url: phone })
    }
    for (const { kind, label } of SOCIALS) {
      const url = cleanUrl(form.get(kind))
      if (url === null) return setError(`The ${label} link is not a full web address. Copy it from your browser's address bar.`)
      if (url) v.links.push({ kind, label, url })
    }
    const others = links.filter((l) => l.label.trim() || l.url.trim()).map((l) => ({ label: l.label.trim(), url: cleanUrl(l.url) }))
    if (others.some((l) => !l.label || !l.url)) return setError('Each extra link needs a name and a valid web address.')
    v.links.push(...others)
    setError('')
    run(() => saveSettings(v), 'Profile saved')
  }
  return <form className="panel" onSubmit={submit}><h1>Profile</h1>
    <Field label="Name" name="name" defaultValue={s.name} maxLength={80} required />
    <Field label="Role or course" name="headline" defaultValue={s.headline} maxLength={120} />
    <h2>About me</h2>
    <Field label="About you" name="about" defaultValue={s.about} area rows={6} maxLength={1500} hint="Leave an empty line to start a new paragraph." />
    <fieldset className="links"><legend>Details</legend>
      {details.map((d, i) => <div className="link-row" key={d.key}>
        <input value={d.label} onChange={(e) => changeDetail(d.key, { label: e.target.value })} placeholder="Label" aria-label={`Detail ${i + 1} label`} maxLength={30} />
        <input value={d.value} onChange={(e) => changeDetail(d.key, { value: e.target.value })} placeholder="Your answer" aria-label={`Detail ${i + 1}`} maxLength={160} />
        <button type="button" className="btn small quiet" onClick={() => setDetails(details.filter((x) => x.key !== d.key))} aria-label={`Remove detail ${i + 1}`}>Remove</button></div>)}
      <button type="button" className="btn small quiet" onClick={() => setDetails([...details, { label: '', value: '', key: crypto.randomUUID() }])}>Add detail</button>
      <small className="muted">Details left blank are not shown.</small></fieldset>
    <h2>Contact and social</h2>
    <p className="muted">These appear in the footer for everyone. Leave a box blank to hide it.</p>
    <Field label="Gmail" name="email" type="email" defaultValue={s.email} placeholder="you@gmail.com" />
    <Field label="Contact number" name="phone" type="tel" defaultValue={findLink(s.links, 'phone')?.url} placeholder="0917 123 4567" />
    {SOCIALS.map(({ kind, label }) => <Field key={kind} label={label} name={kind} defaultValue={findLink(s.links, kind)?.url} placeholder={`Paste your ${label} link`} inputMode="url" />)}
    <fieldset className="links"><legend>Other links</legend>
      {links.map((l, i) => <div className="link-row" key={l.key}>
        <input value={l.label} onChange={(e) => change(l.key, { label: e.target.value })} placeholder="Name" aria-label={`Link ${i + 1} name`} maxLength={40} />
        <input value={l.url} onChange={(e) => change(l.key, { url: e.target.value })} placeholder="Paste the URL" aria-label={`Link ${i + 1} address`} inputMode="url" />
        <button type="button" className="btn small quiet" onClick={() => setLinks(links.filter((x) => x.key !== l.key))} aria-label={`Remove link ${i + 1}`}>Remove</button></div>)}
      <button type="button" className="btn small quiet" onClick={() => setLinks([...links, { label: '', url: '', key: crypto.randomUUID() }])}>Add link</button></fieldset>
    <p className="error" role="alert">{error}</p>
    <button className="btn" disabled={busy}>Save profile</button></form>
}

function SiteText({ content: { settings: s }, run, busy }) {
  const auto = { tab_title: s.name, footer: `${s.name}, ${new Date().getFullYear()}`, contact_text: 'Nothing is shown' }
  const submit = (e) => {
    e.preventDefault()
    const texts = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]).filter(([, v]) => v))
    for (const key of Object.keys(s.texts || {})) if (!(key in TEXTS)) texts[key] = s.texts[key] // font and About me details
    run(() => saveSettings({ texts }), 'Site text saved')
  }
  return <form className="panel" onSubmit={submit}><h1>Site text</h1>
    <p className="muted">Headings, buttons and small text on the public site. A blank box uses the wording shown in it.</p>
    {Object.entries(TEXTS).map(([key, [label, standard]]) =>
      <Field key={key} label={label} name={key} defaultValue={s.texts?.[key]} placeholder={standard || auto[key]} maxLength={key.endsWith('_text') ? 240 : 60} />)}
    <button className="btn" disabled={busy}>Save site text</button></form>
}

function MoveButtons({ across, list, index, table, run, busy, name }) {
  const move = (step) => {
    const ids = list.map((x) => x.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    run(() => saveOrder(table, ids), 'Order saved')
  }
  return <span className="moves">
    <button className="icon-btn" disabled={busy || index === 0} onClick={() => move(-1)} aria-label={`Move ${name} earlier`}><Icon name={across ? 'left' : 'up'} /></button>
    <button className="icon-btn" disabled={busy || index === list.length - 1} onClick={() => move(1)} aria-label={`Move ${name} later`}><Icon name={across ? 'right' : 'down'} /></button></span>
}

const nextSort = (list) => Math.max(-1, ...list.map((x) => x.sort ?? 0)) + 1

function Photos({ content: { photos }, run, busy }) {
  const [over, setOver] = useState(false)
  const add = (files) => {
    if (!files.length || busy) return
    run(async () => {
      let sort = nextSort(photos)
      for (const file of files) await saveRow('photos', { image_path: await uploadFile(file, 'photos'), caption: '', sort: sort++ })
    }, files.length === 1 ? 'Photo added' : `${files.length} photos added`)
  }
  const drop = (e) => { e.preventDefault(); setOver(false); add([...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'))) }
  const picker = <input type="file" accept={IMAGES} multiple disabled={busy} aria-label="Add photos" onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; add(files) }} />
  return <section className="panel wide"><h1>Photos</h1>
    <label className={'drop' + (over ? ' over' : '') + (busy ? ' off' : '')} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <Icon name="image" size={28} /><strong>{busy ? 'Saving' : 'Add photos'}</strong><span>Choose files or drop them here. Upright photos fit best.</span>
      {picker}</label>
    <p className="muted">The carousel beside your name shows them in this order.</p>
    <ul className="photo-grid">{photos.map((p, i) => <li key={p.id} style={{ viewTransitionName: `row-${p.id}` }}>
      <span className="photo-pic"><img src={fileUrl(p.image_path)} alt="" /></span>
      <form className="caption" onSubmit={(e) => { e.preventDefault(); const caption = new FormData(e.currentTarget).get('caption'); run(() => saveRow('photos', { id: p.id, caption }), 'Caption saved') }}>
        <input name="caption" defaultValue={p.caption} placeholder="Add a caption" aria-label={`Caption for photo ${i + 1}`} maxLength={140} />
        <button className="btn small quiet" disabled={busy}>Save</button></form>
      <div className="photo-tools"><MoveButtons across list={photos} index={i} table="photos" run={run} busy={busy} name={`photo ${i + 1}`} />
        <DeleteButton busy={busy} onDelete={() => run(async () => { await deleteRow('photos', p.id); await removeFile(p.image_path) }, 'Photo deleted')} /></div>
    </li>)}
      <li className="add-tile"><label className={busy ? 'off' : ''}><Icon name="plus" size={36} />{picker}</label></li></ul></section>
}

const KINDS = {
  projects: { title: 'Projects', one: 'project', Label: 'Project', file: 'image_path', accept: IMAGES, fileLabel: 'Tile picture (optional, artwork is made for you if you skip it)' },
  certificates: { title: 'Certificates', one: 'certificate', Label: 'Certificate', file: 'file_path', accept: FILES, fileLabel: 'Certificate picture or PDF (optional)' },
}

function Items({ content, table, run, busy, draft }) {
  const [editing, setEditing] = useState(draft || null)
  const list = content[table]
  const kind = KINDS[table]
  if (editing) return <ItemForm table={table} kind={kind} item={editing} sort={nextSort(list)} run={run} busy={busy} onClose={() => setEditing(null)} />
  return <section className="panel wide"><div className="panel-head"><h1>{kind.title}</h1><button className="btn" onClick={() => setEditing({})}>Add {kind.one}</button></div>
    {!list.length && <p className="empty">Nothing here yet. Add your first {kind.one}.</p>}
    <ul className="rows">{list.map((x, i) => <li key={x.id} style={{ viewTransitionName: `row-${x.id}` }}>
      {table === 'projects' && !x.image_path ? <ProjectArt className="row-pic" seed={x.id} />
        : !x[kind.file] ? <span className="row-pic"><Icon name="award" /></span>
          : isPdfPath(x[kind.file]) ? <span className="row-pic"><PdfPages src={fileUrl(x[kind.file])} width={240} title="" /></span>
            : <img src={fileUrl(x[kind.file])} alt="" />}
      <span className="row-text"><strong>{x.title}</strong><span>{table === 'projects' ? siteName(x.url) : [x.issuer, x.year].filter(Boolean).join(', ')}</span></span>
      {table === 'projects' && !x.published && <span className="chip">Hidden</span>}
      <MoveButtons list={list} index={i} table={table} run={run} busy={busy} name={x.title} />
      <button className="btn small quiet" onClick={() => setEditing(x)}>Edit</button>
      <DeleteButton busy={busy} onDelete={() => run(async () => { await deleteRow(table, x.id); await removeFile(x[kind.file]) }, `${kind.Label} deleted`)} />
    </li>)}</ul></section>
}

function ItemForm({ table, kind, item, sort, run, busy, onClose }) {
  const isProject = table === 'projects'
  const [error, setError] = useState('')
  const [dropFile, setDropFile] = useState(false)
  const old = item[kind.file]
  const submit = async (e) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget))
    const file = v.file
    delete v.file
    v.title = v.title.trim()
    if (!v.title) return setError('Add a title.')
    if (isProject) {
      v.url = cleanUrl(v.url)
      if (!v.url) return setError('Paste a full web address, such as https://example.com')
      v.published = v.published === 'on'
    }
    setError('')
    const ok = await run(async () => {
      if (file?.size) v[kind.file] = await uploadFile(file, table)
      else if (dropFile) v[kind.file] = ''
      await saveRow(table, item.id ? { id: item.id, ...v } : { ...v, sort })
      if (old && v[kind.file] !== undefined) await removeFile(old)
    }, `${kind.Label} saved`)
    if (ok) onClose()
  }
  return <form className="panel" onSubmit={submit}><h1>{item.id ? 'Edit' : 'Add'} {kind.one}</h1>
    {isProject && <Field label="Project link" name="url" defaultValue={item.url} placeholder="Paste the URL here" inputMode="url" autoFocus={!item.url} required />}
    <Field label="Title" name="title" defaultValue={item.title} autoFocus={Boolean(item.url && !item.id)} maxLength={100} required />
    {isProject ? <>
      <Field label="Description" name="description" defaultValue={item.description} area rows={3} maxLength={300} />
      <Field label="Tags" name="tags" defaultValue={item.tags} hint="Separate them with commas." maxLength={120} />
    </> : <>
      <Field label="Given by" name="issuer" defaultValue={item.issuer} maxLength={100} />
      <Field label="Year" name="year" defaultValue={item.year} inputMode="numeric" maxLength={4} />
    </>}
    <Field label={kind.fileLabel} name="file" type="file" accept={kind.accept} hint={old ? 'Choosing a new file replaces the current one.' : undefined} />
    {old && <label className="check"><input type="checkbox" checked={dropFile} onChange={(e) => setDropFile(e.target.checked)} />Remove the current file</label>}
    {isProject && <label className="check"><input type="checkbox" name="published" defaultChecked={item.published ?? true} />Show on the public site</label>}
    <p className="error" role="alert">{error}</p>
    <div className="actions"><button className="btn" disabled={busy}>{busy ? 'Saving' : `Save ${kind.one}`}</button><button type="button" className="btn quiet" onClick={onClose}>Cancel</button></div></form>
}

function Resume({ content: { settings: s }, run, busy }) {
  const replace = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    run(async () => {
      if (file.type !== 'application/pdf') throw new Error('Choose a PDF file.')
      const path = await uploadFile(file, 'resume')
      await saveSettings({ resume_path: path })
      await removeFile(s.resume_path)
    }, 'Resume uploaded')
  }
  return <section className="panel"><h1>Resume</h1>
    <p>{s.resume_path ? 'Your resume is on the public site.' : 'No resume yet. The section stays hidden until you upload one.'}</p>
    <p className="muted">Anyone can open it, so use a copy without your home address or phone number.</p>
    <div className="actions">
      <label className={'btn file-btn' + (busy ? ' off' : '')}>{s.resume_path ? 'Replace PDF' : 'Upload PDF'}<input type="file" accept="application/pdf" onChange={replace} disabled={busy} /></label>
      {s.resume_path && <><a className="btn quiet" href={fileUrl(s.resume_path)} target="_blank" rel="noopener noreferrer">Open</a>
        <DeleteButton busy={busy} onDelete={() => run(async () => { await saveSettings({ resume_path: '' }); await removeFile(s.resume_path) }, 'Resume deleted')} /></>}
    </div></section>
}

function Preferences({ content: { settings: s }, run, busy, look }) {
  const [error, setError] = useState('')
  const setPassword = (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const v = Object.fromEntries(new FormData(form))
    if (v.password !== v.again) return setError('The two passwords do not match.')
    setError('')
    run(() => changePassword(v.password), 'Password changed').then((ok) => ok && form.reset())
  }
  return <>
    <section className="panel wide"><h1>Preferences</h1>
      <p className="muted">What you pick here is saved and becomes the look of the whole site, for every visitor.</p>
      <h2>Color</h2>
      <div className="themes"><ThemeChoices value={s.theme} disabled={busy} onPick={(theme, name) => run(() => saveSettings({ theme }), `${name} applied`)} /></div>
      <h2>Font</h2>
      <div className="themes"><FontChoices value={s.texts?.font || 'redhat'} disabled={busy} onPick={(font, name) => run(() => saveSettings({ texts: { ...s.texts, font } }), `${name} applied`)} /></div>
      <fieldset><legend>What new visitors see first</legend>{[['light', 'Light mode'], ['dark', 'Dark mode'], ['system', 'Match their device']].map(([v, label]) =>
        <label className="check" key={v}><input type="radio" name="mode" checked={s.default_mode === v} disabled={busy} onChange={() => { look.choose({ mode: null }); run(() => saveSettings({ default_mode: v }), 'Starting mode saved') }} />{label}</label>)}
        <p className="muted">Visitors can still switch between light and dark.</p></fieldset></section>
    <form className="panel" onSubmit={setPassword}><h1>Change password</h1>
      <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={12} hint="At least 12 characters." required />
      <Field label="New password again" name="again" type="password" autoComplete="new-password" required />
      <p className="error" role="alert">{error}</p>
      <button className="btn" disabled={busy || isDemo}>Change password</button></form></>
}
