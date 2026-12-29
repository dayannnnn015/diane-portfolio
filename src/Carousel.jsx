import { useEffect, useRef, useState } from 'react'
import { fileUrl } from './data.js'

const wrap = (i, n) => ((i % n) + n) % n
const SIDES = 3 // cards drawn on each side; the outermost one is invisible and fades in when needed

// A large photo in the center with smaller ones stepping back on both sides.
// It moves only when someone swipes it, drags it, clicks a card or dot, or presses the arrow keys.
export default function Carousel({ photos, onOpen }) {
  const n = photos.length
  const [at, setAt] = useState(0) // counts up and down without limit, so it can loop forever
  const [drag, setDrag] = useState(0)
  const deck = useRef(null)
  const start = useRef(null)
  const moved = useRef(false)
  const current = wrap(at, n)
  const nameOf = (i) => photos[i].caption || `Photo ${i + 1} of ${n}`

  const jumpTo = (i) => {
    const forward = wrap(i - current, n)
    setAt(at + (forward > n / 2 ? forward - n : forward))
  }
  const choose = (offset) => {
    if (moved.current) return
    if (offset) setAt(at + offset)
    else onOpen({ src: fileUrl(photos[current].image_path), title: nameOf(current), caption: photos[current].caption })
  }
  // The arrow keys work whenever the photos are on screen, unless the person is typing or viewing a large photo.
  useEffect(() => {
    if (n < 2) return
    const el = deck.current
    let rest = 0
    const key = (e) => {
      if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
      const box = el.getBoundingClientRect()
      if (box.bottom < 120 || box.top > innerHeight - 120) return
      e.preventDefault()
      setAt((was) => was + (e.key === 'ArrowRight' ? 1 : -1))
    }
    // Sideways scrolling, from a touchpad or a tilting mouse wheel.
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      if (Math.abs(e.deltaX) < 12 || e.timeStamp < rest) return
      rest = e.timeStamp + 450
      setAt((was) => was + Math.sign(e.deltaX))
    }
    addEventListener('keydown', key)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => { removeEventListener('keydown', key); el.removeEventListener('wheel', wheel) }
  }, [n])
  const down = (e) => { moved.current = false; if (n > 1 && !e.button) start.current = e.clientX }
  const move = (e) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    if (!moved.current && Math.abs(dx) < 8) return
    if (!moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId) }
    setDrag(dx)
  }
  const up = (e) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    start.current = null
    setDrag(0)
    if (moved.current && e.type === 'pointerup' && Math.abs(dx) > 45) setAt(at + (dx < 0 ? 1 : -1))
  }

  const offsets = n === 1 ? [0] : Array.from({ length: SIDES * 2 + 1 }, (_, k) => k - SIDES)
  return <div className="carousel" role="group" aria-roledescription="carousel" aria-label="Photos">
    <div className="deck" ref={deck} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ '--drag': `${drag * 0.5}px` }}>
      {offsets.map((offset) => {
        const i = wrap(at + offset, n)
        return <button key={at + offset} className={`card d${Math.abs(offset)}${offset < 0 ? ' left' : ''}${drag ? ' held' : ''}`}
          tabIndex={offset ? -1 : 0} aria-hidden={offset ? true : undefined} aria-label={offset ? undefined : `Enlarge ${nameOf(i)}`} onClick={() => choose(offset)}>
          <img src={fileUrl(photos[i].image_path)} alt="" draggable="false" />
          {photos[i].caption && <span>{photos[i].caption}</span>}
        </button>
      })}
    </div>
    {n > 1 && (n <= 10
      ? <div className="dots">{photos.map((p, i) => <button key={p.id} aria-label={`Show photo ${i + 1}`} aria-current={i === current ? 'true' : undefined} onClick={() => jumpTo(i)} />)}</div>
      : <p className="dots">{current + 1} / {n}</p>)}
    <p className="sr" aria-live="polite">{at !== 0 && nameOf(current)}</p>
  </div>
}
