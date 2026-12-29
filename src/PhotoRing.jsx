import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import Lightbox from './Lightbox.jsx'
import { fileUrl } from './data.js'
import { calm, tilt } from './motion.js'

const SLOTS = 8 // places around the ring; photos repeat or take turns to fill them
const STEP = 360 / SLOTS
const wrap = (i, n) => ((i % n) + n) % n

export default function PhotoRing({ photos }) {
  const n = photos.length
  const [front, setFront] = useState(0)
  const [playing, setPlaying] = useState(() => !calm())
  const [talk, setTalk] = useState(false)
  const stage = useRef(null)
  const [large, setLarge] = useState(null)
  const cards = useRef(new Map())
  const m = useRef({ pos: 0, target: null, held: false, drag: null, front: 0 }).current
  const photo = photos[wrap(front, n)]
  const name = photo.caption || `Photo ${wrap(front, n) + 1}`

  const paint = useCallback(() => {
    for (const [i, el] of cards.current) {
      const angle = (i - m.pos) * STEP
      el.style.transform = `rotateY(${angle}deg) translateZ(var(--radius))`
      el.style.setProperty('--shade', ((1 - Math.cos((angle * Math.PI) / 180)) * 0.4).toFixed(3))
    }
  }, [m])
  useLayoutEffect(paint)

  useEffect(() => {
    if (n < 2) return
    let frame, last = 0
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const before = m.pos
      if (m.target !== null) {
        m.pos += (m.target - m.pos) * (calm() ? 1 : 1 - Math.exp(-dt * 7))
        if (Math.abs(m.target - m.pos) < 0.002) { m.pos = m.target; m.target = null }
      } else if (playing && !m.held && !m.drag) m.pos += dt * 0.17
      if (m.pos !== before || m.drag) paint()
      const nearest = Math.round(m.pos)
      if (nearest !== m.front) { m.front = nearest; setFront(nearest) }
      frame = requestAnimationFrame(tick)
    }
    // Only runs while the ring is on screen.
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick) }
    })
    watch.observe(stage.current)
    return () => { watch.disconnect(); cancelAnimationFrame(frame) }
  }, [n, playing, m, paint])

  const go = (to) => { setTalk(true); setPlaying(false); m.target = to }
  const step = (by) => go(Math.round(m.target ?? m.pos) + by)
  const open = () => { setPlaying(false); setLarge({ src: fileUrl(photo.image_path), title: name, caption: photo.caption }) }

  const down = (e) => {
    if (e.button) return
    m.drag = { x: e.clientX, from: m.pos, moved: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 }
  }
  const move = (e) => {
    const d = m.drag
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 6) return
      d.moved = true
      m.target = null
      stage.current.setPointerCapture(e.pointerId)
    }
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.speed = (e.clientX - d.lastX) / dt
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    m.pos = d.from - dx / 210
  }
  const up = (e) => {
    const d = m.drag
    m.drag = null
    if (!d) return
    if (d.moved) {
      const speed = e.timeStamp - d.lastT < 80 ? d.speed : 0
      m.target = Math.round(m.pos - Math.max(-3, Math.min(3, speed * 1.1)))
      return
    }
    if (e.type !== 'pointerup') return
    const card = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.dataset?.slot)
    if (!card) return
    const slot = Number(card.dataset.slot)
    if (slot === m.front) open()
    else go(slot)
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    if (e.key === 'Enter') open()
  }

  return <section className="photos" aria-label="Photos">
    {n === 1
      ? <button className="single" onClick={open} aria-label={`Enlarge ${name}`} {...tilt}><img src={fileUrl(photo.image_path)} alt={name} /></button>
      : <div className="stage" ref={stage} tabIndex={0} role="group" aria-label={`Photo ring showing ${name}. Use the arrow keys to turn it and Enter to enlarge.`}
        onKeyDown={onKey} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerEnter={(e) => { m.held = e.pointerType === 'mouse' }} onPointerLeave={() => { m.held = false }}>
        <div className="ring" aria-hidden="true">
          {Array.from({ length: SLOTS }, (_, k) => front - SLOTS / 2 + k).map((i) =>
            <div key={i} className="ring-card" data-slot={i} ref={(el) => { if (el) cards.current.set(i, el); else cards.current.delete(i) }}>
              <img src={fileUrl(photos[wrap(i, n)].image_path)} alt="" draggable="false" />
            </div>)}
        </div>
      </div>}
    <div className="photo-bar">
      <p aria-live={talk ? 'polite' : 'off'}>{photo.caption}</p>
      {n > 1 && <div className="photo-nav">
        <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous photo"><Icon name="left" /></button>
        <button className="icon-btn" onClick={() => { setTalk(false); if (playing) m.target = Math.round(m.pos); setPlaying(!playing) }} aria-label={playing ? 'Stop turning' : 'Turn the ring'}><Icon name={playing ? 'pause' : 'play'} /></button>
        <button className="icon-btn" onClick={() => step(1)} aria-label="Next photo"><Icon name="right" /></button>
      </div>}
    </div>
    <Lightbox item={large} onClose={() => setLarge(null)} />
  </section>
}
