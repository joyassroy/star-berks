import { NextResponse } from 'next/server'
import { getMongoDb, formatTimestamp } from '@/lib/mongo'
import { getRequestInfo, getDhakaDate } from '@/lib/requestInfo'

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}))
    const type = body.type === 'click' ? 'click' : 'visit'
    const label = String(body.label || '/').trim().slice(0, 80)
    const { ip, device } = getRequestInfo(req)
    const date = getDhakaDate()

    const db = await getMongoDb()

    if (type === 'visit') {
      await db.collection('analytics_daily').updateOne(
        { date },
        {
          $inc: { visits: 1 },
          $addToSet: { unique_ips: ip },
          $setOnInsert: { date, clicks: 0 },
        },
        { upsert: true }
      )
    } else {
      await db.collection('analytics_daily').updateOne(
        { date },
        {
          $inc: { clicks: 1 },
          $setOnInsert: { date, visits: 0, unique_ips: [] },
        },
        { upsert: true }
      )

      if (label) {
        await db.collection('analytics_clicks').updateOne(
          { label },
          {
            $inc: { count: 1 },
            $set: { label, last_clicked_at: formatTimestamp(), last_device: device },
          },
          { upsert: true }
        )
      }
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
