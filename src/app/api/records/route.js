import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, stripMongoId } from '@/lib/mongo'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = await getMongoDb()
  const records = (
    await db.collection('user_records').find({ user_id: Number(user.id) }).sort({ id: -1 }).toArray()
  ).map(stripMongoId)

  const team = (
    await db
      .collection('users')
      .find(
        { referred_by: user.refer_code },
        {
          projection: {
            _id: 0,
            id: 1,
            uid: 1,
            name: 1,
            phone: 1,
            vip_level: 1,
            recharge_total: 1,
            total_income: 1,
            created_at: 1,
          },
        }
      )
      .sort({ id: -1 })
      .toArray()
  )

  return NextResponse.json({ records, team })
}
