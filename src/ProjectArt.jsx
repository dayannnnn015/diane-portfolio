// Draws a picture for a project that has none. The project's id is the seed, so each project
// gets its own artwork and keeps it. The colors follow the site theme.
function randomFrom(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const COLORS = ['var(--band)', 'var(--primary)', 'var(--line)', 'var(--card)']

function quarters(rnd) {
  const out = []
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
    const [a, b] = [Math.floor(rnd() * 4), 1 + Math.floor(rnd() * 3)]
    const turn = Math.floor(rnd() * 4) * 90
    out.push(<g key={`${x}.${y}`} transform={`translate(${x * 40} ${y * 40}) rotate(${turn} 20 20)`}>
      <rect width="40.5" height="40.5" fill={COLORS[a]} />
      {rnd() < 0.82 && <path d="M0 0H40A40 40 0 0 1 0 40Z" fill={COLORS[(a + b) % 4]} />}</g>)
  }
  return out
}
function blocks(rnd) {
  const out = []
  for (let row = 0; row < 7; row++) for (let col = 0; col < 7; col++) {
    const x = 160 + (col - row) * 26, y = 18 + (col + row) * 13, h = 8 + rnd() * rnd() * 92
    out.push(<g key={`${row}.${col}`} transform={`translate(${x} ${y + 30 - h})`}>
      <path d={`M-26 13L0 26V${26 + h}L-26 ${13 + h}Z`} fill="var(--band)" />
      <path d={`M26 13L0 26V${26 + h}L26 ${13 + h}Z`} fill="var(--primary)" />
      <path d="M0 0L26 13L0 26L-26 13Z" fill={rnd() < 0.25 ? 'var(--card)' : 'var(--line)'} /></g>)
  }
  return out
}
function waves(rnd) {
  const out = [<circle key="c" cx={60 + rnd() * 200} cy={45 + rnd() * 30} r={22 + rnd() * 18} fill="var(--primary)" />]
  const fills = ['var(--line)', 'var(--primary)', 'var(--band)']
  for (let i = 0; i < 3; i++) {
    const base = 88 + i * 34, points = Array.from({ length: 6 }, () => base + (rnd() - 0.5) * 52)
    let d = `M0 200V${points[0]}`
    for (let k = 1; k < 6; k++) d += `C${k * 64 - 32} ${points[k - 1]} ${k * 64 - 32} ${points[k]} ${k * 64} ${points[k]}`
    out.push(<path key={i} d={d + 'V200Z'} fill={fills[i]} />)
  }
  return out
}
function rings(rnd) {
  const out = []
  for (let k = 0; k < 3; k++) {
    const x = 40 + k * 120 + rnd() * 30, y = 30 + rnd() * 140, size = 62 + rnd() * 50, from = Math.floor(rnd() * 4)
    for (let i = 0; i < 5; i++) out.push(<circle key={`${k}.${i}`} cx={x} cy={y} r={size * (1 - i * 0.2)} fill={COLORS[(from + i) % 4]} />)
  }
  return out
}

export default function ProjectArt({ seed, className }) {
  const rnd = randomFrom(seed)
  const draw = [quarters, blocks, waves, rings][Math.floor(rnd() * 4)]
  return <svg className={className} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="200" fill="var(--soft)" />{draw(rnd)}</svg>
}
