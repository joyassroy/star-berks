import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getMongoDb, verifyPassword } from './mongo'

export const SUPER_ADMIN_COOKIE = 'edp_super_admin_session'
export const SUPER_DEVICE_COOKIE = 'edp_sa_device'

function getSecret() {
  return (
    process.env.SUPER_ADMIN_SESSION_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    'edp-super-admin-vault-hmac-secret-v1'
  )
}

function sign(payloadB64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadB64).digest('base64url')
}

export function hashToken(raw) {
  return crypto.createHash('sha256').update(String(raw || '')).digest('hex')
}

export function createSuperAdminToken(username) {
  const payload = {
    role: 'superadmin',
    username: String(username || 'superadmin'),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 3,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${encoded}.${sign(encoded)}`
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [encoded, sig] = token.split('.')
  if (!encoded || !sig) return null
  const expected = sign(encoded)
  const a = Buffer.from(sig, 'utf8')
  const b = Buffer.from(expected, 'utf8')
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (parsed?.role !== 'superadmin' || !parsed?.exp || Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export function getAllowedIpsFromEnv() {
  const raw = String(process.env.SUPER_ADMIN_ALLOWED_IPS || '').trim()
  if (!raw) return []
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export function isIpAllowedByEnv(ip) {
  const list = getAllowedIpsFromEnv()
  if (list.length === 0) return true
  return list.includes(String(ip || '').trim())
}

export async function getSuperAdminLock(db) {
  const doc = await db.collection('super_admin_security').findOne({ _id: 'lock' })
  return doc || { lock_enabled: false, locked_ip: '', device_token_hash: '', username: null, password_hash: null }
}

const DEFAULT_SUPER_USER = 'edpvault'
const DEFAULT_SUPER_PASS = 'EdpSuper#2026!'

export async function checkSuperAdminCredentials(db, username, password) {
  const lock = await getSuperAdminLock(db)
  const expectedUser = lock.username || process.env.SUPER_ADMIN_USERNAME || DEFAULT_SUPER_USER

  if (String(username || '').trim() !== String(expectedUser).trim()) {
    return { ok: false, expectedUser }
  }

  if (lock.password_hash) {
    return { ok: verifyPassword(password, lock.password_hash), expectedUser }
  }

  const envPass = process.env.SUPER_ADMIN_PASSWORD || DEFAULT_SUPER_PASS
  return { ok: String(password) === String(envPass), expectedUser }
}

export async function getSuperAdminSession(reqIp = null) {
  const cookieStore = await cookies()
  const token = cookieStore.get(SUPER_ADMIN_COOKIE)?.value
  const payload = verifyToken(token)
  if (!payload) return null

  const db = await getMongoDb()
  const lock = await getSuperAdminLock(db)

  if (lock.lock_enabled) {
    const devCookie = cookieStore.get(SUPER_DEVICE_COOKIE)?.value || ''
    if (!devCookie || hashToken(devCookie) !== lock.device_token_hash) {
      return null
    }
    if (reqIp && lock.locked_ip && lock.locked_ip !== reqIp) {
      return null
    }
  }

  if (reqIp && !isIpAllowedByEnv(reqIp)) {
    return null
  }

  return { username: payload.username, lockEnabled: Boolean(lock.lock_enabled), lockedIp: lock.locked_ip || '' }
}
