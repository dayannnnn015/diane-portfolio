import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { fileUrl } from './data.js'
import { calm } from './motion.js'

// A plain carousel. It moves only when someone swipes it or presses a button.
export default function Carousel({ photos, onOpen }) {
  const strip = useRef(null)
  const [at, setAt] = useState(0)
  const n = photos.length
  const index = Math.min(at, n - 1)
  const nameOf = (p, i) => p.caption || `Photo ${i + 1} of ${n}`

  const go = (to) => {
    const el = strip.current
    el.scrollTo({ left: ((to + n) % n) * el.clientWidth, behavior: calm() ? 'auto' : 'smooth' })
  }
  const onScroll = (e) => {
    const { scrollLeft, clientWidth } = e.currentTarget
    if (clientWidth) setAt(Math.max(0, Math.round(scrollLeft / clientWidth)))
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1) }
  }
  return <div className="carousel" role="group" aria-roledescription="carousel" aria-label="Photos" onKeyDown={onKey}>
    <div className="slides" ref={strip} onScroll={onScroll}>
      {photos.map((p, i) => <button key={p.id} className="slide" tabIndex={i === index ? 0 : -1} aria-label={`Enlarge ${nameOf(p, i)}`}
        onClick={() => onOpen({ src: fileUrl(p.image_path), title: nameOf(p, i), caption: p.caption })}>
        <img src={fileUrl(p.image_path)} alt={nameOf(p, i)} loading={i ? 'lazy' : 'eager'} draggable="false" /></button>)}
    </div>
    <div className="carousel-bar">
      <p aria-live="polite">{photos[index].caption}</p>
      {n > 1 && <div className="carousel-nav">
        <button className="round-btn" onClick={() => go(index - 1)} aria-label="Previous photo"><Icon name="left" /></button>
        <span>{index + 1} / {n}</span>
        <button className="round-btn" onClick={() => go(index + 1)} aria-label="Next photo"><Icon name="right" /></button>
      </div>}
    </div>
  </div>
}
