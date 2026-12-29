import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { OWNER_PATH } from './config.js'
import { badKey, loadContent } from './data.js'
import { transition } from './motion.js'
import { FONTS, applyFont } from './fonts.js'
import { THEMES, applyTheme } from './themes.js'
import PublicSite from './PublicSite.jsx'
import Owner from './Owner.jsx'
import { DeskSkeleton, SiteSkeleton } from './Skeleton.jsx'

const isPreview = location.search === '?preview' // the small preview on the owner page
const read = (key) => { if (isPreview) return null; try { return localStorage.getItem(key) } catch { return null } }
const keep = (key, value) => { try { value ? localStorage.setItem(key, value) : localStorage.removeItem(key) } catch { /* private browsing */ } }
// The last look and sign in state, so a refresh starts in the right colors with the right skeleton.
const lastLook = (() => { try { return JSON.parse(localStorage.getItem('last-look')) || {} } catch { return {} } })()
const mayBeSignedIn = () => { try { return Object.keys(localStorage).some((k) => /^sb-.*-auth-token/.test(k)) } catch { return false } }
const onOwnerPage = () => location.hash === '#/' + OWNER_PATH

export default function App() {
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  const [owner, setOwner] = useState(onOwnerPage)
  const [chosen, setChosen] = useState(() => ({ theme: read('theme'), mode: read('mode'), font: read('font') }))

  const reload = useCallback(async () => {
    try {
      const next = await loadContent()
      // On the owner page, saved changes slide into place.
      if (onOwnerPage()) await transition(() => setContent(next))
      else setContent(next)
      setError('')
    } catch (e) { setError(e.message || 'Unknown error') }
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
  const saved = settings ? { theme: settings.theme, font: settings.texts?.font, mode: settings.default_mode } : lastLook
  const preferred = saved.mode || 'light'
  const siteTheme = THEMES[saved.theme] ? saved.theme : 'navy'
  const siteFont = FONTS[saved.font] ? saved.font : 'redhat'
  const font = FONTS[chosen.font] ? chosen.font : siteFont
  const theme = THEMES[chosen.theme] ? chosen.theme : siteTheme
  const mode = chosen.mode || (preferred === 'system'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : preferred)
  useLayoutEffect(() => { applyTheme(theme, mode) }, [theme, mode])
  useLayoutEffect(() => { applyFont(font) }, [font])
  const lookText = settings ? JSON.stringify(saved) : ''
  useEffect(() => { if (lookText) keep('last-look', lookText) }, [lookText])
  const title = settings?.texts?.tab_title || settings?.name
  useEffect(() => { if (title) document.title = title }, [title])

  const choose = (patch) => {
    transition(() => setChosen((was) => ({ ...was, ...patch })), 'wipe')
    for (const [key, value] of Object.entries(patch)) keep(key, value)
  }
  const toggleMode = () => choose({ mode: mode === 'dark' ? 'light' : 'dark' })
  const look = { theme, mode, font, chosen, choose, changed: Boolean(chosen.theme || chosen.mode || chosen.font) }

  if (badKey) return <p className="notice">A secret key is in src/config.js. Remove it, replace that key in Supabase, then use the publishable key.</p>
  if (!content) return error
    ? <div className="notice"><p>The site content could not be loaded.</p><p className="muted">{error}</p><button className="btn" onClick={reload}>Try again</button></div>
    : !owner ? <SiteSkeleton /> : mayBeSignedIn() ? <DeskSkeleton /> : <div className="doorway" role="status" aria-label="Loading"><div className="door still" /></div>
  const shared = { content, look, toggleMode }
  return owner ? <Owner {...shared} reload={reload} /> : <PublicSite {...shared} />
}
