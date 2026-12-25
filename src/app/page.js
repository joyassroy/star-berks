import React from 'react'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb, getSiteConfig, stripMongoId } from '@/lib/mongo'
import AppClient from '@/components/AppClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let user = null
  let plans = []
  let notices = []
  let settings = {}
  let paymentMethods = []
  let faqs = []

  try {
    user = await getSessionUser()
    const db = await getMongoDb()
    plans = (await db.collection('equipment_plans').find({}).sort({ level: 1 }).toArray()).map(stripMongoId)
    notices = (await db.collection('notices').find({}).sort({ id: -1 }).toArray()).map(stripMongoId)
    const config = await getSiteConfig(db)
    settings = config.settings
    paymentMethods = config.paymentMethods
    faqs = config.faqs || []
  } catch (err) {
    console.error('HomePage SSR error:', err)
  }

  return (
    <AppClient
      initialUser={user ? JSON.parse(JSON.stringify(user)) : null}
      initialPlans={plans}
      initialNotices={notices}
      initialSettings={settings}
      initialPaymentMethods={paymentMethods}
      initialFaqs={faqs}
    />
  )
}
