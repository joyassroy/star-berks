import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { getDb, hashPassword, formatTimestamp } from '@/lib/db'
import { createSession, SESSION_COOKIE } from '@/lib/auth'
import { normalizePhone } from '@/lib/i18n'

export async function POST(req) {
  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const phone = normalizePhone(body.phone)
    const password = String(body.password || '')
    const confirmPassword = String(body.confirmPassword || '')
    const referCode = String(body.referCode || '').trim().toUpperCase() || null

    if (!name || !phone || !password) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 })
    }
    if (phone.length < 10 || phone.length > 12) {
      return NextResponse.json({ error: 'Enter a valid Bangladesh phone number.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 })
    }

    const db = getDb()
    const existing = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone)
    if (existing) {
      return NextResponse.json({ error: 'Phone number is already registered.' }, { status: 409 })
    }

    const randSuffix = Math.floor(1000000 + Math.random() * 8999999)
    const uid = `1 ${randSuffix}`
    const ownReferCode = `JEXO${crypto.randomInt(1000, 9999)}${String(randSuffix).slice(-2)}`
    const now = formatTimestamp()

    const result = db
      .prepare(
        `INSERT INTO users (
          uid, name, phone, password_hash, vip_level, balance, recharge_total,
          total_income, today_income, refer_code, referred_by, language, avatar, created_at
        ) VALUES (?, ?, ?, ?, 0, 50.00, 0, 50.00, 0, ?, ?, 'English', '/images/avatar.jpg', ?)`
      )
      .run(uid, name, phone, hashPassword(password), ownReferCode, referCode, now)

    const userId = Number(result.lastInsertRowid)
    db.prepare(
      'INSERT INTO user_records (user_id, title, category, amount, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(userId, 'Registration Bonus', 'Bonus', 50.0, now)

    const token = createSession(userId)
    const res = NextResponse.json({ ok: true, uid })
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return res
  } catch (err) {
    console.error('Register error:', err)
    return NextResponse.json({ error: 'Registration failed.' }, { status: 500 })
  }
}
