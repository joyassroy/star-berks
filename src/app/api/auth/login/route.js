import { NextResponse } from 'next/server'
import { getMongoDb, verifyPassword, logLoginEvent } from '@/lib/mongo'
import { createSession, SESSION_COOKIE } from '@/lib/auth'
import { normalizePhone } from '@/lib/i18n'
import { getRequestInfo } from '@/lib/requestInfo'

export async function POST(req) {
  try {
    const body = await req.json()
    const countryCode = String(body.countryCode || '+880')
    const phone = normalizePhone(body.phone, countryCode)
    const password = String(body.password || '')

    if (!phone || !password) {
      return NextResponse.json({ error: 'Enter phone number and password.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const user = await db.collection('users').findOne({ phone })
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid phone number or password.' }, { status: 401 })
    }

    const { ip, device } = getRequestInfo(req)
    // Always load the website in Bengali (বাংলা) on login; users can still switch in Language settings
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      {
        $set: {
          language: 'বাংলা',
          last_ip: ip,
          last_device: device,
        },
      }
    )

    await logLoginEvent(db, {
      role: 'user',
      userId: user.id,
      name: user.name,
      identifier: user.phone,
      ip,
      device,
    })

    const token = createSession(user.id, Number(user.token_version || 0))
    const res = NextResponse.json({ ok: true })
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return res
  } catch (err) {
    console.error('Login error:', err)
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 })
  }
}
