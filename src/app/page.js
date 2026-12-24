import React from 'react'
import { getSessionUser } from '@/lib/auth'
import { getDb, getSiteConfig } from '@/lib/db'
import AppClient from '@/components/AppClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let user = null
  let plans = []
  let notices = []
  let settings = {}
  let paymentMethods = []

  try {
    user = await getSessionUser()
    const db = getDb()
    plans = db.prepare('SELECT * FROM equipment_plans ORDER BY level ASC').all().map((row) => ({ ...row }))
    notices = db.prepare('SELECT * FROM notices ORDER BY id DESC').all().map((row) => ({ ...row }))
    const config = getSiteConfig(db)
    settings = config.settings
    paymentMethods = config.paymentMethods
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
    />
  )
}
