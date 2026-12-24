import React from 'react'
import { getSessionUser } from '@/lib/auth'
import { getDb } from '@/lib/db'
import AppClient from '@/components/AppClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const user = await getSessionUser()
  const db = getDb()
  const plans = db
    .prepare('SELECT * FROM equipment_plans ORDER BY level ASC')
    .all()
    .map((row) => ({ ...row }))
  const notices = db
    .prepare('SELECT * FROM notices ORDER BY id DESC')
    .all()
    .map((row) => ({ ...row }))

  return (
    <AppClient
      initialUser={user ? JSON.parse(JSON.stringify(user)) : null}
      initialPlans={plans}
      initialNotices={notices}
    />
  )
}
