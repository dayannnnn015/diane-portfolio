const PATHS = {
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  code: 'M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 5l-3 14',
  plus: 'M12 5v14M5 12h14', menu: 'M4 7h16M4 12h16M4 17h16',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7', phone: 'M6 3h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L16 12.500l5 1.500v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
  people: 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 20c.5-3.500 3-5.200 6.500-5.200s6 1.700 6.500 5.200M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 15.300c2 .8 3.200 2.400 3.500 4.700',
  camera: 'M4 7h4l1.500-2.500h5L16 7h4v12H4zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', briefcase: 'M3.500 8h17v11h-17zM9 8V5h6v3M3.500 13h17',
  pause: 'M9 6v12M15 6v12', play: 'M8 5l11 7-11 7z', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.500 4.500L19 7.500',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  award: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.500 14L7 21l5-2.500L17 21l-1.500-7', file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  text: 'M5 7V5h14v2M12 5v14M9 19h6', sliders: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4',
  palette: 'M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.900 0-1.500-1.200-1.600-1.200-2.900 0-1 .8-1.700 1.900-1.700H17a4 4 0 0 0 4-4C21 6.200 17 3 12 3zM7.500 11.500h.01M10 7.500h.01M15 7.500h.01',
  open: 'M8 16L18 6M9 6h9v9',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
}
export default function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
}
