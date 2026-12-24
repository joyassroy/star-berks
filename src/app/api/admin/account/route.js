import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb, hashPassword, verifyPassword, formatTimestamp } from '@/lib/db'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const currentPassword = String(body.currentPassword || '')
    const newUsername = String(body.newUsername || admin.username).trim()
    const newPassword = String(body.newPassword || '')

    if (!newUsername || newUsername.length < 3) {
      return NextResponse.json({ error: 'Username must be at least 3 characters.' }, { status: 400 })
    }

    const db = getDb()
    const dbAdmin = db.prepare('SELECT * FROM admins WHERE id = ?').get(admin.id)
    if (!dbAdmin || !verifyPassword(currentPassword, dbAdmin.password_hash)) {
      return NextResponse.json({ error: 'Current admin password is incorrect.' }, { status: 403 })
    }

    const now = formatTimestamp()
    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 })
      }
      db.prepare('UPDATE admins SET username = ?, password_hash = ?, updated_at = ? WHERE id = ?').run(
        newUsername,
        hashPassword(newPassword),
        now,
        admin.id
      )
    } else {
      db.prepare('UPDATE admins SET username = ?, updated_at = ? WHERE id = ?').run(
        newUsername,
        now,
        admin.id
      )
    }

    return NextResponse.json({ ok: true, username: newUsername })
  } catch (err) {
    console.error('Admin account update error:', err)
    return NextResponse.json({ error: 'Failed to update admin credentials.' }, { status: 500 })
  }
}
