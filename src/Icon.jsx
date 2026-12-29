const PATHS = {
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7',
  palette: 'M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.900 0-1.500-1.200-1.600-1.200-2.900 0-1 .8-1.700 1.900-1.700H17a4 4 0 0 0 4-4C21 6.200 17 3 12 3zM7.500 11.500h.01M10 7.500h.01M15 7.500h.01',
  open: 'M8 16L18 6M9 6h9v9',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
}
export default function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
}
