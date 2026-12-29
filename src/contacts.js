import { cleanUrl } from './data.js'

// The fixed contact boxes on the owner page. Each is saved in the site's list of links under its kind.
export const SOCIALS = [
  { kind: 'facebook', label: 'Facebook', icon: 'people' },
  { kind: 'instagram', label: 'Instagram', icon: 'camera' },
  { kind: 'linkedin', label: 'LinkedIn', icon: 'briefcase' },
  { kind: 'github', label: 'GitHub', icon: 'code' },
]
export const kindOf = (link) => link.kind || SOCIALS.find((s) => s.label.toLowerCase() === (link.label || '').trim().toLowerCase())?.kind
export const findLink = (links, kind) => (links || []).find((l) => kindOf(l) === kind)
export const cleanPhone = (text) => {
  const value = text.trim()
  const digits = value.replace(/\D/g, '').length
  return /^\+?[\d\s().-]+$/.test(value) && digits >= 7 && digits <= 15 ? value : null
}

// Shows a link as a short, readable address.
const shortUrl = (url) => {
  const { hostname, pathname } = new URL(url)
  const text = hostname.replace(/^(www|m)\./, '') + pathname.replace(/\/$/, '')
  return text.length > 38 || /\.php/.test(text) ? hostname.replace(/^(www|m)\./, '') : text
}

export function contactList(settings) {
  const list = []
  if (settings.email) list.push({ label: 'Email', value: settings.email, icon: 'mail', href: 'mailto:' + settings.email })
  const phone = findLink(settings.links, 'phone')
  if (phone && cleanPhone(phone.url)) list.push({ label: 'Phone', value: phone.url, icon: 'phone', href: 'tel:' + phone.url.replace(/[^\d+]/g, '') })
  for (const { kind, label, icon } of SOCIALS) {
    const url = cleanUrl(findLink(settings.links, kind)?.url || '')
    if (url) list.push({ label, value: shortUrl(url), icon, href: url, away: true })
  }
  for (const link of (settings.links || []).filter((l) => !kindOf(l))) {
    const url = cleanUrl(link.url || '')
    if (url) list.push({ label: link.label, value: shortUrl(url), icon: 'open', href: url, away: true })
  }
  return list
}
