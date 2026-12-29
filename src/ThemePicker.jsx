import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { FONTS } from './fonts.js'
import { THEMES } from './themes.js'

function Swatches({ theme }) {
  const { light, dark } = THEMES[theme]
  return <span className="swatches" aria-hidden="true">{[light.bg, light.primary, light.band, dark.primary, dark.bg].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
}

// The same choices are used by the visitor's panel and by the owner's Preferences page.
export function ThemeChoices({ value, onPick, disabled }) {
  return Object.entries(THEMES).map(([id, t]) =>
    <button key={id} type="button" className="theme" aria-pressed={value === id} disabled={disabled} onClick={() => onPick(id, t.name)}><Swatches theme={id} />{t.name}</button>)
}
export function FontChoices({ value, onPick, disabled }) {
  return Object.entries(FONTS).map(([id, f]) =>
    <button key={id} type="button" className="theme" aria-pressed={value === id} disabled={disabled} onClick={() => onPick(id, f.name)} style={{ fontFamily: f.body }}>
      <span className="font-sample" style={{ fontFamily: f.head }} aria-hidden="true">Diane</span>{f.name}</button>)
}

// The viewer's own choice. It is remembered in their browser and changes nothing for anyone else.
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
    <button ref={button} type="button" className="icon-btn" aria-expanded={open} aria-label="Preferences" onClick={() => setOpen(!open)}><Icon name="palette" /></button>
    {open && <div className="picker-panel" role="group" aria-label="Preferences">
      <fieldset className="look"><legend>Color</legend><div className="look-grid"><ThemeChoices value={look.theme} onPick={(theme) => look.choose({ theme })} /></div></fieldset>
      <fieldset className="look"><legend>Light or dark</legend><div className="look-grid">{['light', 'dark'].map((m) =>
        <button key={m} type="button" className="theme" aria-pressed={look.mode === m} onClick={() => look.choose({ mode: m })}>{m === 'light' ? 'Light' : 'Dark'}</button>)}</div></fieldset>
      <fieldset className="look"><legend>Font</legend><div className="look-grid"><FontChoices value={look.font} onPick={(font) => look.choose({ font })} /></div></fieldset>
      {look.changed && <button type="button" className="btn small quiet" onClick={() => look.choose({ theme: null, mode: null, font: null })}>Use original look</button>}
    </div>}
  </div>
}
