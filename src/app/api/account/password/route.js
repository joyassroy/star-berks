import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, hashPassword, verifyPassword } from '@/lib/mongo'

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

    const db = await getMongoDb()
    const dbUser = await db.collection('users').findOne({ id: Number(user.id) })

    if (type === 'login') {
      if (!verifyPassword(currentPassword, dbUser.password_hash)) {
        return NextResponse.json({ error: 'Current login password is incorrect.' }, { status: 403 })
      }
      await db.collection('users').updateOne(
        { id: Number(user.id) },
        { $set: { password_hash: hashPassword(newPassword) } }
      )
      return NextResponse.json({ ok: true, message: 'Login password updated successfully.' })
    } else {
      if (dbUser.withdraw_password_hash && !verifyPassword(currentPassword, dbUser.withdraw_password_hash)) {
        return NextResponse.json({ error: 'Current withdrawal password is incorrect.' }, { status: 403 })
      }
      await db.collection('users').updateOne(
        { id: Number(user.id) },
        { $set: { withdraw_password_hash: hashPassword(newPassword) } }
      )
      return NextResponse.json({ ok: true, message: 'Withdrawal password saved successfully.' })
    }
  } catch (err) {
    console.error('Password error:', err)
    return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 })
  }
}
