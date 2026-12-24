import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getDb, hashPassword, formatTimestamp } from '@/lib/db'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const userId = Number(body.userId)
    if (!userId) return NextResponse.json({ error: 'Missing userId.' }, { status: 400 })

    const db = getDb()
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId)
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    const name = body.name !== undefined ? String(body.name).trim() : user.name
    const phone = body.phone !== undefined ? String(body.phone).trim() : user.phone
    const vipLevel = body.vip_level !== undefined ? Number(body.vip_level) : user.vip_level
    const balance = body.balance !== undefined ? Number(body.balance) : user.balance
    const rechargeTotal = body.recharge_total !== undefined ? Number(body.recharge_total) : user.recharge_total
    const totalIncome = body.total_income !== undefined ? Number(body.total_income) : user.total_income
    const todayIncome = body.today_income !== undefined ? Number(body.today_income) : user.today_income

    db.prepare(
      'UPDATE users SET name = ?, phone = ?, vip_level = ?, balance = ?, recharge_total = ?, total_income = ?, today_income = ? WHERE id = ?'
    ).run(name, phone, vipLevel, balance, rechargeTotal, totalIncome, todayIncome, userId)

    if (body.newLoginPassword && String(body.newLoginPassword).length >= 4) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        hashPassword(String(body.newLoginPassword)),
        userId
      )
    }

    if (body.newWithdrawPassword && String(body.newWithdrawPassword).length >= 4) {
      db.prepare('UPDATE users SET withdraw_password_hash = ? WHERE id = ?').run(
        hashPassword(String(body.newWithdrawPassword)),
        userId
      )
    }

    if (body.clearWallet) {
      db.prepare('DELETE FROM bound_wallets WHERE user_id = ?').run(userId)
    } else if (body.wallet_type && body.wallet_address) {
      const existingWallet = db.prepare('SELECT id FROM bound_wallets WHERE user_id = ?').get(userId)
      if (existingWallet) {
        db.prepare('UPDATE bound_wallets SET wallet_type = ?, account_address = ? WHERE user_id = ?').run(
          String(body.wallet_type).trim(),
          String(body.wallet_address).trim(),
          userId
        )
      } else {
        db.prepare(
          'INSERT INTO bound_wallets (user_id, wallet_type, account_address, created_at) VALUES (?, ?, ?, ?)'
        ).run(userId, String(body.wallet_type).trim(), String(body.wallet_address).trim(), formatTimestamp())
      }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin user update error:', err)
    return NextResponse.json({ error: 'Failed to update user.' }, { status: 500 })
  }
}
