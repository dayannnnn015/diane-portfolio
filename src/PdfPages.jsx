import { useEffect, useRef, useState } from 'react'

// The PDF reader is large, so it downloads only when a PDF is about to be shown.
let reader
const loadReader = () => (reader ??= Promise.all([
  import('pdfjs-dist/legacy/build/pdf.min.mjs'),
  import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
]).then(([pdfjs, worker]) => { pdfjs.GlobalWorkerOptions.workerSrc = worker.default; return pdfjs }).catch((e) => { reader = null; throw e }))

// Draws a PDF as pictures: the first page for a preview, or up to ten pages when opened.
export default function PdfPages({ src, pages = 1, width, title }) {
  const box = useRef(null)
  const [state, setState] = useState('loading')
  useEffect(() => {
    const el = box.current
    let stopped = false, task
    setState('loading')
    const draw = async () => {
      try {
        const pdfjs = await loadReader()
        if (stopped) return
        task = pdfjs.getDocument({ url: src.split('#')[0] })
        const pdf = await task.promise
        const sheets = []
        for (let n = 1; n <= Math.min(pages, pdf.numPages) && !stopped; n++) {
          const page = await pdf.getPage(n)
          const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width })
          const canvas = document.createElement('canvas')
          canvas.width = viewport.width
          canvas.height = viewport.height
          await page.render({ canvas, viewport }).promise
          sheets.push(canvas)
        }
        if (stopped) return
        el.replaceChildren(...sheets)
        setState('ready')
      } catch { if (!stopped) setState('failed') } finally { task?.destroy() }
    }
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); draw() } }, { rootMargin: '300px' })
    watch.observe(el.parentElement)
    return () => { stopped = true; watch.disconnect(); task?.destroy() }
  }, [src, pages, width])
  return <span className={`pdf ${state}`} role="img" aria-label={title}>
    <span ref={box} className="pdf-sheets" />
    {state === 'loading' && <span className="skeleton" />}
    {state === 'failed' && <span className="pdf-note">PDF</span>}
  </span>
}
