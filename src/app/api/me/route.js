import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getSiteConfig, stripMongoId } from '@/lib/mongo'

export async function GET() {
  const user = await getSessionUser()
  const db = await getMongoDb()
  const plans = (await db.collection('equipment_plans').find({}).sort({ level: 1 }).toArray()).map(stripMongoId)
  const notices = (await db.collection('notices').find({}).sort({ id: -1 }).toArray()).map(stripMongoId)
  const { settings, paymentMethods, faqs } = await getSiteConfig(db)

  return NextResponse.json({ user: user || null, plans, notices, settings, paymentMethods, faqs })
}
