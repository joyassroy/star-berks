import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getSiteConfig, round2, logAdminAudit } from '@/lib/mongo'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = Number(body.id)
    const status = body.status === 'Completed' ? 'Completed' : 'Rejected'

    const db = await getMongoDb()
    const withdrawal = await db.collection('withdrawals').findOne({ id })
    if (!withdrawal) return NextResponse.json({ error: 'Withdrawal not found.' }, { status: 404 })
    if (withdrawal.status !== 'Pending') {
      return NextResponse.json({ error: 'Withdrawal has already been processed.' }, { status: 400 })
    }

    await db.collection('withdrawals').updateOne({ id }, { $set: { status } })

    if (status === 'Rejected') {
      const { settings } = await getSiteConfig(db)
      const rate = Number(settings.usdt_rate || 127)
      const refundBdt = withdrawal.currency === 'USD' ? Number(withdrawal.amount) * rate : Number(withdrawal.amount)
      const user = await db.collection('users').findOne({ id: Number(withdrawal.user_id) })
      if (user) {
        await db.collection('users').updateOne(
          { id: Number(withdrawal.user_id) },
          { $set: { balance: round2(Number(user.balance) + refundBdt) } }
        )
      }
    }

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: status === 'Completed' ? 'WITHDRAW_COMPLETED' : 'WITHDRAW_REJECTED',
      target: `Withdraw #${id} (${withdrawal.display_amount} ${withdrawal.method})`,
      details: `User ID: ${withdrawal.user_id} · To: ${withdrawal.target_address || 'N/A'}${status === 'Rejected' ? ' (Refunded)' : ''}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin withdraw update error:', err)
    return NextResponse.json({ error: 'Failed to process withdrawal.' }, { status: 500 })
  }
}
