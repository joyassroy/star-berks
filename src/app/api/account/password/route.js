import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, hashPassword, verifyPassword } from '@/lib/db'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const type = body.type === 'withdraw' ? 'withdraw' : 'login'
    const currentPassword = String(body.currentPassword || '')
    const newPassword = String(body.newPassword || '')

    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 })
    }

    const db = getDb()
    const dbUser = db
      .prepare('SELECT password_hash, withdraw_password_hash FROM users WHERE id = ?')
      .get(user.id)

    if (type === 'login') {
      if (!verifyPassword(currentPassword, dbUser.password_hash)) {
        return NextResponse.json({ error: 'Current login password is incorrect.' }, { status: 403 })
      }
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id)
      return NextResponse.json({ ok: true, message: 'Login password updated successfully.' })
    } else {
      if (dbUser.withdraw_password_hash && !verifyPassword(currentPassword, dbUser.withdraw_password_hash)) {
        return NextResponse.json({ error: 'Current withdrawal password is incorrect.' }, { status: 403 })
      }
      db.prepare('UPDATE users SET withdraw_password_hash = ? WHERE id = ?').run(
        hashPassword(newPassword),
        user.id
      )
      return NextResponse.json({ ok: true, message: 'Withdrawal password saved successfully.' })
    }
  } catch (err) {
    console.error('Password error:', err)
    return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 })
  }
}
