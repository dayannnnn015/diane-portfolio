// Each choice sets a heading font and a reading font.
const RED_HAT = ["'Red Hat Display Variable'", "'Red Hat Text Variable'"]
export const FONTS = {
  redhat: { name: 'Red Hat', head: RED_HAT[0], body: RED_HAT[1] },
  playfair: { name: 'Playfair', head: "'Playfair Display'", body: "'Source Sans 3'" },
  lora: { name: 'Lora', head: "'Lora'", body: "'Lora'" },
  nunito: { name: 'Nunito', head: "'Nunito'", body: "'Nunito'" },
  outfit: { name: 'Outfit', head: "'Outfit'", body: "'Outfit'" },
  grotesk: { name: 'Space Grotesk', head: "'Space Grotesk'", body: "'Source Sans 3'" },
}

export function applyFont(id) {
  const font = FONTS[id] || FONTS.redhat
  document.documentElement.style.setProperty('--head', font.head + ', system-ui, sans-serif')
  document.documentElement.style.setProperty('--body', font.body + ', system-ui, sans-serif')
}
