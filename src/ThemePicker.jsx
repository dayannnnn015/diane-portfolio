import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { THEMES } from './themes.js'

export function Swatches({ theme }) {
  const { light, dark } = THEMES[theme]
  return <span className="swatches" aria-hidden="true">{[light.bg, light.primary, light.band, dark.primary, dark.bg].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
}

// The visitor's own choice. It is remembered in their browser and changes nothing for anyone else.
export default function ThemePicker({ look }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const button = useRef(null)
  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false) }
    const escape = (e) => { if (e.key === 'Escape') { setOpen(false); button.current.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])
  return <div className="picker" ref={box}>
    <button ref={button} className="icon-btn" aria-expanded={open} aria-label="Change colors" onClick={() => setOpen(!open)}><Icon name="palette" /></button>
    {open && <div className="picker-panel" role="group" aria-label="Colors">
      {Object.entries(THEMES).map(([id, t]) =>
        <button key={id} className="theme" aria-pressed={look.theme === id} onClick={() => look.choose({ theme: id })}><Swatches theme={id} />{t.name}</button>)}
      <div className="modes">{['light', 'dark'].map((m) =>
        <button key={m} className="theme" aria-pressed={look.mode === m} onClick={() => look.choose({ mode: m })}>{m === 'light' ? 'Light' : 'Dark'}</button>)}</div>
      {look.changed && <button className="btn small quiet" onClick={() => look.choose({ theme: null, mode: null })}>Use original colors</button>}
    </div>}
  </div>
}
