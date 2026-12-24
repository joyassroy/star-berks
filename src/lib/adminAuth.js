import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getDb, formatTimestamp } from './db'

export const ADMIN_SESSION_COOKIE = 'jexo_admin_session'

export function createAdminSession(adminId) {
  const db = getDb()
  const token = crypto.randomBytes(32).toString('hex')
  db.prepare('INSERT INTO admin_sessions (token, admin_id, created_at) VALUES (?, ?, ?)').run(
    token,
    adminId,
    formatTimestamp()
  )
  return token
}

export function deleteAdminSession(token) {
  if (!token) return
  const db = getDb()
  db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token)
}

export async function getAdminSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  if (!token) return null

  const db = getDb()
  const row = db
    .prepare(
      `SELECT a.id, a.username, a.updated_at
       FROM admin_sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token = ?`
    )
    .get(token)

  return row ? { ...row } : null
}
