import React from 'react'
import { getAdminSession } from '@/lib/adminAuth'
import AdminPanelClient from '@/components/AdminPanelClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Control Console',
  robots: 'noindex, nofollow',
}

export default async function HiddenAdminPage() {
  let admin = null
  try {
    admin = await getAdminSession()
  } catch (err) {
    console.error('Admin SSR error:', err)
  }

  return <AdminPanelClient initialAdmin={admin} />
}
