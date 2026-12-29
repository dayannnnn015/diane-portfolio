import { useCallback, useEffect, useState } from 'react'
import { OWNER_PATH } from './config.js'
import { badKey, loadContent } from './data.js'
import { THEMES, applyTheme } from './themes.js'
import PublicSite from './PublicSite.jsx'
import Owner from './Owner.jsx'

const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const keep = (key, value) => { try { value ? localStorage.setItem(key, value) : localStorage.removeItem(key) } catch { /* private browsing */ } }
const onOwnerPage = () => location.hash === '#/' + OWNER_PATH

export default function App() {
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  const [owner, setOwner] = useState(onOwnerPage)
  const [chosen, setChosen] = useState(() => ({ theme: read('theme'), mode: read('mode') }))

  const reload = useCallback(async () => {
    try { setContent(await loadContent()); setError('') } catch (e) { setError(e.message || 'Unknown error') }
  }, [])
  useEffect(() => { if (!badKey) reload() }, [reload])
  useEffect(() => {
    const onHash = () => {
      setOwner((was) => { const now = onOwnerPage(); if (was !== now) scrollTo(0, 0); return now })
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const settings = content?.settings
  const preferred = settings?.default_mode || 'light'
  const siteTheme = THEMES[settings?.theme] ? settings.theme : 'navy'
  // The owner page always shows the saved site theme, so what she picks is what she sees.
  const theme = !owner && THEMES[chosen.theme] ? chosen.theme : siteTheme
  const mode = chosen.mode || (preferred === 'system'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : preferred)
  useEffect(() => { applyTheme(theme, mode) }, [theme, mode])
  const title = settings?.texts?.tab_title || settings?.name
  useEffect(() => { if (title) document.title = title }, [title])

  const choose = (patch) => {
    setChosen((was) => ({ ...was, ...patch }))
    for (const [key, value] of Object.entries(patch)) keep(key, value)
  }
  const toggleMode = () => choose({ mode: mode === 'dark' ? 'light' : 'dark' })
  const look = { theme, mode, choose, changed: Boolean(chosen.theme || chosen.mode) }

  if (badKey) return <p className="notice">A secret key is in src/config.js. Remove it, replace that key in Supabase, then use the publishable key.</p>
  if (!content) return error
    ? <div className="notice"><p>The site content could not be loaded.</p><p className="muted">{error}</p><button className="btn" onClick={reload}>Try again</button></div>
    : <p className="notice muted">Loading</p>
  const shared = { content, look, toggleMode }
  return owner ? <Owner {...shared} reload={reload} /> : <PublicSite {...shared} />
}
