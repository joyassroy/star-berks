import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getDb } from './db'

export const ADMIN_SESSION_COOKIE = 'jexo_admin_session'

function getSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.SESSION_SECRET || 'jexo-green-energy-admin-hmac-secret-v1'
}

function signPayload(payloadBase64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadBase64).digest('base64url')
}

export function createAdminSession(adminId, username = 'admin') {
  const payload = {
    id: Number(adminId),
    username: String(username),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = signPayload(encoded)
  return `${encoded}.${sig}`
}

export function deleteAdminSession() {
  // Stateless signed cookie: cleared via res.cookies.delete()
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [encoded, sig] = token.split('.')
  if (!encoded || !sig) return null

  const expected = signPayload(encoded)
  const sigBuf = Buffer.from(sig, 'utf8')
  const expBuf = Buffer.from(expected, 'utf8')
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!payload?.id || !payload?.exp || Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  const payload = verifyAdminToken(token)
  if (!payload) return null

  try {
    const db = getDb()
    const row = db
      .prepare('SELECT id, username, updated_at FROM admins WHERE id = ?')
      .get(payload.id)
    if (row) return { ...row }
  } catch {
    // Fallback to verified signed token claims if DB lookup fails
  }

  return {
    id: payload.id,
    username: payload.username || 'admin',
    updated_at: null,
  }
}
