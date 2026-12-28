import React from 'react'
import { headers } from 'next/headers'
import { getSuperAdminSession } from '@/lib/superAdminAuth'
import SuperAdminClient from '@/components/SuperAdminClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Super Admin Control Vault',
  robots: { index: false, follow: false },
}

export default async function SuperAdminPage() {
  const hdrs = await headers()
  const fwd = hdrs.get('x-forwarded-for') || ''
  const ip =
    hdrs.get('cf-connecting-ip') ||
    hdrs.get('x-real-ip') ||
    (fwd ? fwd.split(',')[0].trim() : '') ||
    'unknown'
  const admin = await getSuperAdminSession(ip)
  return <SuperAdminClient initialAdmin={admin} />
}
