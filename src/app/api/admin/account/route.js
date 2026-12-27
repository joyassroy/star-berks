import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, hashPassword, verifyPassword, formatTimestamp, logAdminAudit } from '@/lib/mongo'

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

    const db = await getMongoDb()
    const dbAdmin = await db.collection('admins').findOne({ id: Number(admin.id) })
    if (!dbAdmin || !verifyPassword(currentPassword, dbAdmin.password_hash)) {
      return NextResponse.json({ error: 'Current admin password is incorrect.' }, { status: 403 })
    }

    const updates = { username: newUsername, updated_at: formatTimestamp() }
    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 })
      }
      updates.password_hash = hashPassword(newPassword)
    }

    await db.collection('admins').updateOne({ id: Number(admin.id) }, { $set: updates })
    await logAdminAudit(db, {
      adminUsername: newUsername,
      action: 'ADMIN_SECURITY_UPDATED',
      target: `Admin #${admin.id}`,
      details: `Username: ${newUsername}${newPassword ? ' · PasswordChanged' : ''}`,
    })
    return NextResponse.json({ ok: true, username: newUsername })
  } catch (err) {
    console.error('Admin account update error:', err)
    return NextResponse.json({ error: 'Failed to update admin credentials.' }, { status: 500 })
  }
}
