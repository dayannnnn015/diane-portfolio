import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_KEY } from './config.js'
import { demoContent } from './demo.js'

const BUCKET = 'portfolio'
export const isDemo = !SUPABASE_URL || !SUPABASE_KEY

function isSecretKey(key) {
  if (key.startsWith('sb_secret_')) return true
  try { return JSON.parse(atob(key.split('.')[1])).role === 'service_role' } catch { return false }
}
export const badKey = isSecretKey(SUPABASE_KEY)

const db = isDemo || badKey ? null : createClient(SUPABASE_URL, SUPABASE_KEY)
const demo = isDemo ? demoContent() : null

const check = ({ data, error }) => { if (error) throw error; return data }
const checkChanged = (res) => {
  const rows = check(res)
  if (!rows?.length) throw new Error('Nothing was saved. Sign in again with the owner account.')
  return rows[0]
}

export async function loadContent() {
  if (isDemo) return structuredClone(demo)
  const list = (table) => db.from(table).select('*').order('sort').order('id').then(check)
  const [settings, photos, projects, certificates] = await Promise.all([
    db.from('settings').select('*').eq('id', 1).single().then(check),
    list('photos'), list('projects'), list('certificates'),
  ])
  return { settings, photos, projects, certificates }
}

export async function saveSettings(patch) {
  if (isDemo) return void Object.assign(demo.settings, patch)
  checkChanged(await db.from('settings').update(patch).eq('id', 1).select())
}

export async function saveRow(table, row) {
  const { id, ...values } = row
  if (isDemo) {
    if (id) Object.assign(demo[table].find((r) => r.id === id), values)
    else demo[table].push({ ...values, id: crypto.randomUUID() })
    return
  }
  checkChanged(id
    ? await db.from(table).update(values).eq('id', id).select()
    : await db.from(table).insert(values).select())
}

export async function deleteRow(table, id) {
  if (isDemo) { demo[table] = demo[table].filter((r) => r.id !== id); return }
  checkChanged(await db.from(table).delete().eq('id', id).select())
}

export async function saveOrder(table, ids) {
  if (isDemo) { demo[table].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); return }
  const results = await Promise.all(ids.map((id, sort) => db.from(table).update({ sort }).eq('id', id).select()))
  results.forEach(checkChanged)
}

// Shrinks photos before upload. Redrawing also removes hidden details such as GPS location.
async function preparePhoto(file, longest) {
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch {
    throw new Error('This picture could not be read. Use a JPG, PNG or WebP file.')
  }
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.86))
}

export async function uploadFile(file, folder) {
  const isPdf = file.type === 'application/pdf'
  const body = isPdf ? file : await preparePhoto(file, folder === 'certificates' ? 2800 : 1800)
  if (body.size > 10 * 1024 * 1024) throw new Error('This file is over 10 MB. Choose a smaller one.')
  if (isDemo) return URL.createObjectURL(body) + (isPdf ? '#pdf' : '')
  const path = `${folder}/${crypto.randomUUID()}.${isPdf ? 'pdf' : 'jpg'}`
  check(await db.storage.from(BUCKET).upload(path, body, { contentType: isPdf ? 'application/pdf' : 'image/jpeg' }))
  return path
}

// A leftover file is harmless, so a failed cleanup never blocks the owner's change.
export async function removeFile(path) {
  if (!path || isDemo) return
  try { await db.storage.from(BUCKET).remove([path]) } catch { /* ignored on purpose */ }
}

export function fileUrl(path, download) {
  if (!path) return ''
  if (isDemo) return path
  return db.storage.from(BUCKET).getPublicUrl(path, download ? { download } : undefined).data.publicUrl
}
export const isPdfPath = (path) => /(\.pdf|#pdf)$/i.test(path || '')

export async function currentOwner() {
  if (isDemo) return false
  const { data } = await db.auth.getSession()
  if (!data.session) return false
  return check(await db.rpc('is_owner')) === true
}

export async function signIn(email, password) {
  if (isDemo) return
  const { error } = await db.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.code === 'invalid_credentials' ? 'That email and password do not match.' : error.message)
  if (!(await currentOwner())) {
    await db.auth.signOut()
    throw new Error('This account is not the owner of this site.')
  }
}
export async function signOut() { if (!isDemo) await db.auth.signOut() }
export async function changePassword(password) {
  if (isDemo) return
  check(await db.auth.updateUser({ password }))
}

export function cleanUrl(text) {
  const value = text.trim()
  if (!value) return ''
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^/:]+:\d/.test(value) ? value : 'https://' + value)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.')) return url.href
  } catch { /* falls through */ }
  return null
}
export const siteName = (url) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' } }
