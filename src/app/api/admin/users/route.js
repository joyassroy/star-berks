import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getNextId, hashPassword, formatTimestamp, round2, logAdminAudit } from '@/lib/mongo'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const userId = Number(body.userId)
    if (!userId) return NextResponse.json({ error: 'Missing userId.' }, { status: 400 })

    const db = await getMongoDb()
    const user = await db.collection('users').findOne({ id: userId })
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    const nextVipLevel = body.vip_level !== undefined ? Number(body.vip_level) : Number(user.vip_level || 0)
    const existingOwned = Array.isArray(user.owned_vips)
      ? user.owned_vips.map(Number).filter((n) => n > 0)
      : Number(user.vip_level || 0) > 0
      ? [Number(user.vip_level)]
      : []

    let nextOwned = existingOwned
    if (Array.isArray(body.owned_vips)) {
      nextOwned = [...new Set(body.owned_vips.map(Number).filter((n) => n > 0))].sort((a, b) => a - b)
    } else if (body.vip_level !== undefined) {
      if (nextVipLevel <= 0) {
        nextOwned = []
      } else {
        nextOwned = [...new Set([...existingOwned, nextVipLevel])].sort((a, b) => a - b)
      }
    }

    const updates = {
      name: body.name !== undefined ? String(body.name).trim() : user.name,
      phone: body.phone !== undefined ? String(body.phone).trim() : user.phone,
      vip_level: nextVipLevel,
      owned_vips: nextOwned,
      balance: body.balance !== undefined ? round2(body.balance) : user.balance,
      recharge_total: body.recharge_total !== undefined ? round2(body.recharge_total) : user.recharge_total,
      total_income: body.total_income !== undefined ? round2(body.total_income) : user.total_income,
      today_income: body.today_income !== undefined ? round2(body.today_income) : user.today_income,
    }

    if (body.newLoginPassword && String(body.newLoginPassword).length >= 4) {
      updates.password_hash = hashPassword(String(body.newLoginPassword))
      // Bump token_version to force auto-logout on all active user sessions
      updates.token_version = Number(user.token_version || 0) + 1
    }

    if (body.newWithdrawPassword && String(body.newWithdrawPassword).length >= 4) {
      updates.withdraw_password_hash = hashPassword(String(body.newWithdrawPassword))
    }

    await db.collection('users').updateOne({ id: userId }, { $set: updates })

    if (body.clearWallet) {
      await db.collection('bound_wallets').deleteOne({ user_id: userId })
    } else if (body.wallet_type && body.wallet_address) {
      const existingWallet = await db.collection('bound_wallets').findOne({ user_id: userId })
      if (existingWallet) {
        await db.collection('bound_wallets').updateOne(
          { user_id: userId },
          {
            $set: {
              wallet_type: String(body.wallet_type).trim(),
              account_address: String(body.wallet_address).trim(),
            },
          }
        )
      } else {
        const wId = await getNextId(db, 'bound_wallets')
        await db.collection('bound_wallets').insertOne({
          id: wId,
          user_id: userId,
          wallet_type: String(body.wallet_type).trim(),
          account_address: String(body.wallet_address).trim(),
          created_at: formatTimestamp(),
        })
      }
    }

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'USER_UPDATED',
      target: `User #${userId} (${updates.name})`,
      details: `Balance: ৳${updates.balance} · VIP: ${updates.vip_level} · Owned: [${nextOwned.join(',')}]${body.newLoginPassword ? ' · LoginPwdReset' : ''}${body.newWithdrawPassword ? ' · WithdrawPwdReset' : ''}${body.clearWallet ? ' · WalletCleared' : ''}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin user update error:', err)
    return NextResponse.json({ error: 'Failed to update user.' }, { status: 500 })
  }
}
