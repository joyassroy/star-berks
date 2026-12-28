import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getMongoDb, hashPassword, logAdminAudit } from '@/lib/mongo'
import { getRequestInfo } from '@/lib/requestInfo'
import {
  SUPER_DEVICE_COOKIE,
  getSuperAdminSession,
  hashToken,
} from '@/lib/superAdminAuth'

export async function POST(req) {
  const { ip, device } = getRequestInfo(req)
  const admin = await getSuperAdminSession(ip)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const db = await getMongoDb()

    // Toggle Device + IP Lock
    if (body.action === 'lock_device') {
      const token = crypto.randomBytes(32).toString('hex')
      await db.collection('super_admin_security').updateOne(
        { _id: 'lock' },
        {
          $set: {
            lock_enabled: true,
            locked_ip: body.lockIp ? ip : '',
            device_token_hash: hashToken(token),
            locked_device: device,
          },
        },
        { upsert: true }
      )
      await logAdminAudit(db, {
        adminUsername: admin.username,
        action: 'SUPER_DEVICE_LOCKED',
        target: body.lockIp ? `IP: ${ip}` : 'Device Only',
        details: device,
      })

      const res = NextResponse.json({ ok: true, lockEnabled: true, lockedIp: body.lockIp ? ip : '' })
      res.cookies.set(SUPER_DEVICE_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
      })
      return res
    }

    if (body.action === 'unlock_device') {
      await db.collection('super_admin_security').updateOne(
        { _id: 'lock' },
        { $set: { lock_enabled: false, locked_ip: '', device_token_hash: '' } },
        { upsert: true }
      )
      await logAdminAudit(db, {
        adminUsername: admin.username,
        action: 'SUPER_DEVICE_UNLOCKED',
        target: 'Super Admin Vault',
      })
      return NextResponse.json({ ok: true, lockEnabled: false, lockedIp: '' })
    }

    if (body.action === 'update_credentials') {
      const newUsername = String(body.username || '').trim()
      const newPassword = String(body.password || '')
      if (newUsername.length < 3) {
        return NextResponse.json({ error: 'Username must be at least 3 characters.' }, { status: 400 })
      }
      const updates = { username: newUsername }
      if (newPassword) {
        if (newPassword.length < 6) {
          return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
        }
        updates.password_hash = hashPassword(newPassword)
      }
      await db.collection('super_admin_security').updateOne(
        { _id: 'lock' },
        { $set: updates },
        { upsert: true }
      )
      await logAdminAudit(db, {
        adminUsername: admin.username,
        action: 'SUPER_CREDENTIALS_UPDATED',
        target: `ID: ${newUsername}`,
      })
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 })
  } catch (err) {
    console.error('Super security error:', err)
    return NextResponse.json({ error: 'Failed to update security.' }, { status: 500 })
  }
}
