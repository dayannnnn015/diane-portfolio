import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import PdfPages from './PdfPages.jsx'

// Shows one picture or PDF large. Clicking a picture switches to its full size, for reading small print.
export default function Lightbox({ item, onClose }) {
  const dialog = useRef(null)
  const [full, setFull] = useState(false)
  useEffect(() => { setFull(false); if (item) dialog.current.showModal() }, [item])
  if (!item) return null
  const close = () => dialog.current.close()
  return <dialog ref={dialog} className="lightbox" aria-label={item.title} onClose={onClose} onClick={(e) => { if (e.target.dataset.backdrop) close() }}>
    <div className={full ? 'lightbox-view full' : 'lightbox-view'} data-backdrop="1">
      <button className={item.pdf ? 'lightbox-img is-pdf' : 'lightbox-img'} onClick={() => setFull(!full)} aria-label={full ? 'Fit to screen' : 'Show full size'}>
        {item.pdf ? <PdfPages src={item.src} pages={10} width={2000} title={item.title} /> : <img src={item.src} alt={item.title} />}</button>
    </div>
    <div className="lightbox-bar">
      <p>{item.caption}</p>
      <a href={item.src} target="_blank" rel="noopener noreferrer">Open in new tab</a>
      <button className="icon-btn" onClick={close} aria-label="Close" autoFocus><Icon name="close" /></button>
    </div>
  </dialog>
}
