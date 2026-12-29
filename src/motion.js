import { flushSync } from 'react-dom'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Applies a change with a smooth transition where the browser supports it.
export function transition(update, kind = 'fade') {
  if (!document.startViewTransition || calm() || document.hidden) { update(); return Promise.resolve() }
  document.documentElement.dataset.move = kind
  const t = document.startViewTransition(() => flushSync(update))
  t.ready.catch(() => {})
  t.finished.catch(() => {})
  return t.updateCallbackDone
}

// Tips an element toward the mouse. Put these on a wrapper and rotate its child in CSS.
export const tilt = {
  onPointerMove(e) {
    if (e.pointerType !== 'mouse' || calm()) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ry', ((e.clientX - box.left) / box.width - 0.5) * 16 + 'deg')
    e.currentTarget.style.setProperty('--rx', (0.5 - (e.clientY - box.top) / box.height) * 14 + 'deg')
  },
  onPointerLeave(e) {
    e.currentTarget.style.setProperty('--ry', '0deg')
    e.currentTarget.style.setProperty('--rx', '0deg')
  },
}
