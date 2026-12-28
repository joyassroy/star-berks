import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { getMongoDb, getNextId, getSiteConfig, hashPassword, formatTimestamp, round2, logLoginEvent } from '@/lib/mongo'
import { createSession, SESSION_COOKIE } from '@/lib/auth'
import { normalizePhone } from '@/lib/i18n'
import { getRequestInfo } from '@/lib/requestInfo'

export async function POST(req) {
  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const countryCode = String(body.countryCode || '+880')
    const phone = normalizePhone(body.phone, countryCode)
    const password = String(body.password || '')
    const confirmPassword = String(body.confirmPassword || '')
    const referCode = String(body.referCode || '').trim().toUpperCase() || null

    if (!name || !phone || !password) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 })
    }
    if (phone.length < 7 || phone.length > 18) {
      return NextResponse.json({ error: 'Enter a valid phone number.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const existing = await db.collection('users').findOne({ phone })
    if (existing) {
      return NextResponse.json({ error: 'Phone number is already registered.' }, { status: 409 })
    }

    const userId = await getNextId(db, 'users')
    const randSuffix = Math.floor(1000000 + Math.random() * 8999999)
    const uid = `1 ${randSuffix}`
    const ownReferCode = `EDP${crypto.randomInt(1000, 9999)}${String(randSuffix).slice(-2)}`
    const now = formatTimestamp()

    const { settings } = await getSiteConfig(db)
    const bonusEnabled = String(settings.reg_bonus_enabled ?? '0') === '1'
    const rawBonus = Number(settings.reg_bonus_amount ?? 0)
    const regBonus = bonusEnabled && Number.isFinite(rawBonus) && rawBonus > 0 ? round2(rawBonus) : 0

    const { ip, device } = getRequestInfo(req)
    await db.collection('users').insertOne({
      id: userId,
      uid,
      name,
      phone,
      password_hash: hashPassword(password),
      withdraw_password_hash: null,
      vip_level: 0,
      balance: regBonus,
      recharge_total: 0,
      total_income: regBonus,
      today_income: 0,
      refer_code: ownReferCode,
      referred_by: referCode,
      language: 'বাংলা',
      avatar: '/images/avatar.jpg',
      last_power_at: null,
      signup_ip: ip,
      last_ip: ip,
      last_device: device,
      token_version: 0,
      created_at: now,
    })

    await logLoginEvent(db, {
      role: 'register',
      userId,
      name,
      identifier: phone,
      ip,
      device,
    })

    if (regBonus > 0) {
      const recId = await getNextId(db, 'user_records')
      await db.collection('user_records').insertOne({
        id: recId,
        user_id: userId,
        title: 'Registration Bonus',
        category: 'Bonus',
        amount: regBonus,
        created_at: now,
      })
    }

    const token = createSession(userId, 0)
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
