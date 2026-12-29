import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { THEMES } from './themes.js'
import { TEXTS } from './texts.js'
import { Swatches } from './ThemePicker.jsx'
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

function Login({ onDone }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true); setError('')
    try { await signIn(form.get('email'), form.get('password')); onDone() } catch (err) { setError(err.message); setBusy(false) }
  }
  if (isDemo) return <main className="login"><h1>Owner page</h1>
    <p>This is demo mode, so there is no password yet. Changes disappear when the page reloads.</p>
    <button className="btn" onClick={onDone}>Open the demo editor</button><a href="#/">Back to the site</a></main>
  return <main className="login"><h1>Owner sign in</h1>
    <form onSubmit={submit}>
      <Field label="Email" name="email" type="email" autoComplete="username" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <p className="error" role="alert">{error}</p>
      <button className="btn" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
    </form><a href="#/">Back to the site</a></main>
}

const TABS = ['Profile', 'Photos', 'Projects', 'Certificates', 'Resume', 'Site text', 'Settings']

export default function Owner({ content, reload, look, toggleMode }) {
  const { mode } = look
  const [allowed, setAllowed] = useState(null)
  const [tab, setTab] = useState('Profile')
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)
  const timer = useRef()

  useEffect(() => { currentOwner().then(setAllowed, () => setAllowed(false)) }, [])

  // Runs one change, refreshes the content, and reports what happened.
  const run = async (work, done) => {
    clearTimeout(timer.current)
    setBusy(true); setNote(null)
    let ok = false
    try { await work(); await reload(); setNote({ text: done }); ok = true } catch (e) { setNote({ text: e.message || 'That did not save. Try again.', bad: true }) }
    setBusy(false)
    if (ok) timer.current = setTimeout(() => setNote(null), 4000)
    return ok
  }

  if (allowed === null) return <p className="notice muted">Loading</p>
  if (!allowed) return <Login onDone={() => { setAllowed(true); reload() }} />

  const shared = { content, run, busy }
  return <>
    <header className="top"><div className="wrap top-in">
      <strong>Portfolio editor</strong>
      <span className="top-actions">
        <a href="#/">View site</a>
        <button className="icon-btn" onClick={toggleMode} aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /></button>
        <button className="btn small quiet" onClick={async () => { await signOut(); setAllowed(false) }}>Sign out</button>
      </span>
    </div></header>
    <main className="wrap editor">
      {isDemo && <p className="demo">Demo mode. Changes disappear when the page reloads.</p>}
      <nav className="tabs" aria-label="Editor sections">{TABS.map((t) =>
        <button key={t} aria-current={t === tab ? 'page' : undefined} onClick={() => setTab(t)}>{t}</button>)}</nav>
      {tab === 'Profile' && <Profile {...shared} />}
      {tab === 'Photos' && <Photos {...shared} />}
      {tab === 'Projects' && <Items {...shared} table="projects" />}
      {tab === 'Certificates' && <Items {...shared} table="certificates" />}
      {tab === 'Resume' && <Resume {...shared} />}
      {tab === 'Site text' && <SiteText {...shared} />}
      {tab === 'Settings' && <Settings {...shared} look={look} />}
    </main>
    <div className="toast-area" role="status">{note && <p className={note.bad ? 'toast bad' : 'toast'}>{note.text}</p>}</div>
  </>
}

function Profile({ content: { settings: s }, run, busy }) {
  const [error, setError] = useState('')
  const [links, setLinks] = useState(() => (s.links || []).map((l) => ({ ...l, key: crypto.randomUUID() })))
  const change = (key, patch) => setLinks(links.map((l) => (l.key === key ? { ...l, ...patch } : l)))
  const submit = (e) => {
    e.preventDefault()
    const v = {}
    for (const key of ['name', 'headline', 'about', 'email']) v[key] = new FormData(e.currentTarget).get(key).trim()
    v.links = links.filter((l) => l.label.trim() || l.url.trim()).map((l) => ({ label: l.label.trim(), url: cleanUrl(l.url) }))
    if (v.links.some((l) => !l.label || !l.url)) return setError('Each link needs a name and a valid web address.')
    setError('')
    run(() => saveSettings(v), 'Profile saved')
  }
  return <form className="panel" onSubmit={submit}><h1>Profile</h1>
    <Field label="Name" name="name" defaultValue={s.name} maxLength={80} required />
    <Field label="Role or course" name="headline" defaultValue={s.headline} maxLength={120} />
    <Field label="Introduction" name="about" defaultValue={s.about} area rows={4} maxLength={600} />
    <Field label="Public email" name="email" type="email" defaultValue={s.email} hint="Visitors can see this. Leave it blank to hide it." />
    <fieldset className="links"><legend>Links</legend>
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
    run(() => saveSettings({ texts }), 'Site text saved')
  }
  return <form className="panel" onSubmit={submit}><h1>Site text</h1>
    <p className="muted">Headings, buttons and small text on the public site. A blank box uses the wording shown in it.</p>
    {Object.entries(TEXTS).map(([key, [label, standard]]) =>
      <Field key={key} label={label} name={key} defaultValue={s.texts?.[key]} placeholder={standard || auto[key]} maxLength={key.endsWith('_text') ? 240 : 60} />)}
    <button className="btn" disabled={busy}>Save site text</button></form>
}

function MoveButtons({ list, index, table, run, busy, name }) {
  const move = (step) => {
    const ids = list.map((x) => x.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    run(() => saveOrder(table, ids), 'Order saved')
  }
  return <span className="moves">
    <button className="icon-btn" disabled={busy || index === 0} onClick={() => move(-1)} aria-label={`Move ${name} earlier`}><Icon name="up" /></button>
    <button className="icon-btn" disabled={busy || index === list.length - 1} onClick={() => move(1)} aria-label={`Move ${name} later`}><Icon name="down" /></button></span>
}

const nextSort = (list) => Math.max(-1, ...list.map((x) => x.sort ?? 0)) + 1

function Photos({ content: { photos }, run, busy }) {
  const add = (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    if (!files.length) return
    run(async () => {
      let sort = nextSort(photos)
      for (const file of files) await saveRow('photos', { image_path: await uploadFile(file, 'photos'), caption: '', sort: sort++ })
    }, files.length === 1 ? 'Photo added' : `${files.length} photos added`)
  }
  return <section className="panel wide"><div className="panel-head"><h1>Carousel photos</h1>
    <label className={'btn file-btn' + (busy ? ' off' : '')}>Add photos<input type="file" accept={IMAGES} multiple onChange={add} disabled={busy} /></label></div>
    <p className="muted">The carousel shows them in this order. Upright photos fill the frame best.</p>
    {!photos.length && <p className="empty">No photos yet. Add one to start the carousel.</p>}
    <ul className="rows">{photos.map((p, i) => <li key={p.id}>
      <img src={fileUrl(p.image_path)} alt="" />
      <form className="caption" onSubmit={(e) => { e.preventDefault(); const caption = new FormData(e.currentTarget).get('caption'); run(() => saveRow('photos', { id: p.id, caption }), 'Caption saved') }}>
        <input name="caption" defaultValue={p.caption} placeholder="Add a caption" aria-label={`Caption for photo ${i + 1}`} maxLength={140} />
        <button className="btn small quiet" disabled={busy}>Save caption</button></form>
      <MoveButtons list={photos} index={i} table="photos" run={run} busy={busy} name={`photo ${i + 1}`} />
      <DeleteButton busy={busy} onDelete={() => run(async () => { await deleteRow('photos', p.id); await removeFile(p.image_path) }, 'Photo deleted')} />
    </li>)}</ul></section>
}

const KINDS = {
  projects: { title: 'Projects', one: 'project', Label: 'Project', file: 'image_path', accept: IMAGES, fileLabel: 'Tile picture (optional)' },
  certificates: { title: 'Certificates', one: 'certificate', Label: 'Certificate', file: 'file_path', accept: FILES, fileLabel: 'Certificate picture or PDF (optional)' },
}

function Items({ content, table, run, busy }) {
  const [editing, setEditing] = useState(null)
  const list = content[table]
  const kind = KINDS[table]
  if (editing) return <ItemForm table={table} kind={kind} item={editing} sort={nextSort(list)} run={run} busy={busy} onClose={() => setEditing(null)} />
  return <section className="panel wide"><div className="panel-head"><h1>{kind.title}</h1><button className="btn" onClick={() => setEditing({})}>Add {kind.one}</button></div>
    {!list.length && <p className="empty">Nothing here yet. Add your first {kind.one}.</p>}
    <ul className="rows">{list.map((x, i) => <li key={x.id}>
      {x[kind.file] && !isPdfPath(x[kind.file]) ? <img src={fileUrl(x[kind.file])} alt="" /> : <span className="row-blank" aria-hidden="true">{x.title.slice(0, 1)}</span>}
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
    {isProject && <Field label="Project link" name="url" defaultValue={item.url} placeholder="Paste the URL here" inputMode="url" autoFocus required />}
    <Field label="Title" name="title" defaultValue={item.title} maxLength={100} required />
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

function Settings({ content: { settings: s }, run, busy, look }) {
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
    <section className="panel wide"><h1>Color theme</h1>
      <p className="muted">This is the site's main theme. Visitors see it first, and can try the others for themselves.</p>
      <div className="themes">{Object.entries(THEMES).map(([id, th]) =>
        <button key={id} className="theme" aria-pressed={s.theme === id} disabled={busy} onClick={() => { look.choose({ theme: null }); run(() => saveSettings({ theme: id }), `${th.name} applied`) }}>
          <Swatches theme={id} />{th.name}</button>)}</div>
      <fieldset><legend>What new visitors see first</legend>{[['light', 'Light mode'], ['dark', 'Dark mode'], ['system', 'Match their device']].map(([v, label]) =>
        <label className="check" key={v}><input type="radio" name="mode" checked={s.default_mode === v} disabled={busy} onChange={() => { look.choose({ mode: null }); run(() => saveSettings({ default_mode: v }), 'Starting mode saved') }} />{label}</label>)}
        <p className="muted">Visitors can still switch between light and dark.</p></fieldset></section>
    <form className="panel" onSubmit={setPassword}><h1>Change password</h1>
      <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={12} hint="At least 12 characters." required />
      <Field label="New password again" name="again" type="password" autoComplete="new-password" required />
      <p className="error" role="alert">{error}</p>
      <button className="btn" disabled={busy || isDemo}>Change password</button></form></>
}
