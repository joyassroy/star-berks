import { NextResponse } from 'next/server'
import { getMongoDb, logLoginEvent } from '@/lib/mongo'
import { getRequestInfo } from '@/lib/requestInfo'
import {
  SUPER_ADMIN_COOKIE,
  SUPER_DEVICE_COOKIE,
  checkSuperAdminCredentials,
  createSuperAdminToken,
  getSuperAdminLock,
  hashToken,
  isIpAllowedByEnv,
} from '@/lib/superAdminAuth'

export async function POST(req) {
  try {
    const body = await req.json()
    const username = String(body.username || '').trim()
    const password = String(body.password || '')
    const { ip, device } = getRequestInfo(req)

    if (!username || !password) {
      return NextResponse.json({ error: 'Enter Super Admin ID and password.' }, { status: 400 })
    }

    if (!isIpAllowedByEnv(ip)) {
      return NextResponse.json({ error: 'Access denied from this IP address.' }, { status: 403 })
    }

    const db = await getMongoDb()
    const lock = await getSuperAdminLock(db)

    if (lock.lock_enabled) {
      const devCookie = req.cookies.get(SUPER_DEVICE_COOKIE)?.value || ''
      if (!devCookie || hashToken(devCookie) !== lock.device_token_hash) {
        return NextResponse.json({ error: 'Access denied: Unauthorized device.' }, { status: 403 })
      }
      if (lock.locked_ip && lock.locked_ip !== ip) {
        return NextResponse.json({ error: 'Access denied: IP address does not match locked IP.' }, { status: 403 })
      }
    }

    const auth = await checkSuperAdminCredentials(db, username, password)
    if (!auth.ok) {
      return NextResponse.json({ error: 'Invalid Super Admin ID or password.' }, { status: 401 })
    }

    await logLoginEvent(db, {
      role: 'superadmin',
      name: auth.expectedUser,
      identifier: auth.expectedUser,
      ip,
      device,
    })

    const token = createSuperAdminToken(auth.expectedUser)
    const res = NextResponse.json({
      ok: true,
      admin: {
        username: auth.expectedUser,
        lockEnabled: Boolean(lock.lock_enabled),
        lockedIp: lock.locked_ip || '',
      },
    })
    res.cookies.set(SUPER_ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 3,
    })
    return res
  } catch (err) {
    console.error('Super admin login error:', err)
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 })
  }
}
