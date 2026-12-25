import { NextResponse } from 'next/server'
import { getDb, verifyPassword } from '@/lib/db'
import { createAdminSession, ADMIN_SESSION_COOKIE } from '@/lib/adminAuth'

export async function POST(req) {
  try {
    const body = await req.json()
    const username = String(body.username || '').trim()
    const password = String(body.password || '')

    if (!username || !password) {
      return NextResponse.json({ error: 'Enter admin username and password.' }, { status: 400 })
    }

    const db = getDb()
    const admin = db.prepare('SELECT id, username, password_hash FROM admins WHERE username = ?').get(username)
    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 })
    }

    const token = createAdminSession(admin.id, admin.username)
    const res = NextResponse.json({ ok: true, admin: { id: admin.id, username: admin.username } })
    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch (err) {
    console.error('Admin login error:', err)
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 })
  }
}
