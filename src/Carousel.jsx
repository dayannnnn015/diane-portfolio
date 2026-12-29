import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { fileUrl } from './data.js'

export default function Carousel({ photos }) {
  const strip = useRef(null)
  const [at, setAt] = useState(0)
  const index = Math.min(at, photos.length - 1)

  const go = (n) => {
    const next = (n + photos.length) % photos.length
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.current.scrollTo({ left: next * strip.current.clientWidth, behavior: calm ? 'auto' : 'smooth' })
  }
  const onScroll = (e) => {
    const { scrollLeft, clientWidth } = e.currentTarget
    if (clientWidth) setAt(Math.max(0, Math.round(scrollLeft / clientWidth)))
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1) }
  }

  return (
    <section className="carousel" aria-label="Photos" aria-roledescription="carousel">
      <div className="strip" ref={strip} tabIndex={0} aria-label="Photo strip, use the left and right arrow keys" role="group" onKeyDown={onKey}
        onScroll={onScroll}>
        {photos.map((p, i) => (
          <img key={p.id} src={fileUrl(p.image_path)} alt={p.caption || `Photo ${i + 1} of ${photos.length}`} loading={i ? 'lazy' : 'eager'} />
        ))}
      </div>
      <div className="carousel-bar">
        <p aria-live="polite">{photos[index].caption}</p>
        {photos.length > 1 && <div className="carousel-nav">
          <button className="icon-btn" onClick={() => go(index - 1)} aria-label="Previous photo"><Icon name="left" /></button>
          <span>{index + 1} of {photos.length}</span>
          <button className="icon-btn" onClick={() => go(index + 1)} aria-label="Next photo"><Icon name="right" /></button>
        </div>}
      </div>
    </section>
  )
}
