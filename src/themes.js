// Each theme has a light and a dark version. Copy a block to add your own.
const t = (bg, card, ink, muted, line, band, bandInk, bandMuted, primary, onPrimary, soft) =>
  ({ bg, card, ink, muted, line, band, bandInk, bandMuted, primary, onPrimary, soft })

export const THEMES = {
  navy: {
    name: 'Navy and Cream',
    light: t('#F0EBD8', '#FFFFFF', '#0D1321', '#3E5C76', '#748CAB', '#1D2D44', '#FFFFFF', '#F0EBD8', '#3E5C76', '#FFFFFF', '#DDE3E9'),
    dark: t('#0D1321', '#1D2D44', '#F0EBD8', '#B4C2D3', '#3E5C76', '#1D2D44', '#F0EBD8', '#B4C2D3', '#A6B8CE', '#0D1321', '#2A3F5A'),
  },
  pine: {
    name: 'Pine and Marigold',
    light: t('#F5F8F7', '#FFFFFF', '#14312C', '#526863', '#A9C4BB', '#14312C', '#FFFFFF', '#D9E7E2', '#0F6B5C', '#FFFFFF', '#D9E7E2'),
    dark: t('#0C1D1A', '#14312C', '#EDF4F1', '#AFC5BE', '#2F5A51', '#14312C', '#FFFFFF', '#D9E7E2', '#F2B544', '#14312C', '#1E443D'),
  },
  plum: {
    name: 'Plum and Rose',
    light: t('#FBF6F8', '#FFFFFF', '#3B1F3A', '#735770', '#D6B7C9', '#3B1F3A', '#FFFFFF', '#F1DCE6', '#A8325F', '#FFFFFF', '#F1DCE6'),
    dark: t('#1D101D', '#3B1F3A', '#FBF1F6', '#D8BCCB', '#6C4468', '#3B1F3A', '#FFFFFF', '#F1DCE6', '#F09BBB', '#2A142A', '#532F51'),
  },
  slate: {
    name: 'Slate and Sky',
    light: t('#F4F6F9', '#FFFFFF', '#14213D', '#53617A', '#B3C0D3', '#14213D', '#FFFFFF', '#DCE6F7', '#2459C9', '#FFFFFF', '#DCE6F7'),
    dark: t('#0B1220', '#14213D', '#EEF3FB', '#AFBDD4', '#34486F', '#14213D', '#FFFFFF', '#DCE6F7', '#8FB4FF', '#0B1220', '#21345A'),
  },
}

export function applyTheme(theme, mode) {
  const colors = (THEMES[theme] || THEMES.navy)[mode]
  const root = document.documentElement
  for (const [k, v] of Object.entries(colors)) root.style.setProperty('--' + k, v)
  root.style.background = colors.bg
  try { localStorage.setItem('last-bg', colors.bg) } catch { /* private browsing */ }
  root.style.colorScheme = mode
  root.dataset.mode = mode
}
