import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getNextId, getSiteConfig, formatTimestamp, round2, logAdminAudit } from '@/lib/mongo'

export async function PATCH(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = Number(body.id)
    const status = body.status === 'Success' ? 'Success' : 'Rejected'

    const db = await getMongoDb()
    const deposit = await db.collection('deposits').findOne({ id })
    if (!deposit) return NextResponse.json({ error: 'Deposit not found.' }, { status: 404 })
    if (deposit.status !== 'Pending') {
      return NextResponse.json({ error: 'Deposit has already been processed.' }, { status: 400 })
    }

    await db.collection('deposits').updateOne({ id }, { $set: { status } })

    if (status === 'Success') {
      const { settings } = await getSiteConfig(db)
      const rate = Number(settings.usdt_rate || 127)
      const bdtCredit = deposit.currency === 'USD' ? Number(deposit.amount) * rate : Number(deposit.amount)
      const now = formatTimestamp()
      const user = await db.collection('users').findOne({ id: Number(deposit.user_id) })

      // Auto-increment used_amount on the receiving payment number so limit auto-switching triggers
      if (deposit.target_account) {
        await db.collection('payment_methods').updateOne(
          { account_value: deposit.target_account },
          { $inc: { used_amount: bdtCredit } }
        )
      }

      if (user) {
        await db.collection('users').updateOne(
          { id: Number(deposit.user_id) },
          {
            $set: {
              balance: round2(Number(user.balance) + bdtCredit),
              recharge_total: round2(Number(user.recharge_total) + bdtCredit),
            },
          }
        )

        const recId = await getNextId(db, 'user_records')
        await db.collection('user_records').insertOne({
          id: recId,
          user_id: Number(deposit.user_id),
          title: `Deposit Approved (${deposit.method})`,
          category: 'Income',
          amount: bdtCredit,
          created_at: now,
        })

        // Level 1 ONLY: 10% Deposit Commission
        if (user.referred_by) {
          const level1Ref = await db.collection('users').findOne({ refer_code: user.referred_by })
          if (level1Ref) {
            const commission = round2(bdtCredit * 0.1)
            if (commission > 0) {
              await db.collection('users').updateOne(
                { id: Number(level1Ref.id) },
                {
                  $set: {
                    balance: round2(Number(level1Ref.balance) + commission),
                    total_income: round2(Number(level1Ref.total_income) + commission),
                    today_income: round2(Number(level1Ref.today_income) + commission),
                  },
                }
              )
              const commRecId = await getNextId(db, 'user_records')
              await db.collection('user_records').insertOne({
                id: commRecId,
                user_id: Number(level1Ref.id),
                title: `Level 1 Deposit Commission (10%) - ${user.name}`,
                category: 'Commission',
                amount: commission,
                created_at: now,
              })
            }
          }
        }
      }
    }

    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: status === 'Success' ? 'DEPOSIT_APPROVED' : 'DEPOSIT_REJECTED',
      target: `Deposit #${id} (${deposit.display_amount} ${deposit.method})`,
      details: `User ID: ${deposit.user_id}${deposit.txid ? ` · TxID: ${deposit.txid}` : ''}`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin deposit update error:', err)
    return NextResponse.json({ error: 'Failed to process deposit.' }, { status: 500 })
  }
}
