import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { deleteAdminSession, ADMIN_SESSION_COOKIE } from '@/lib/adminAuth'

export async function POST() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  deleteAdminSession(token)
  const res = NextResponse.json({ ok: true })
  res.cookies.delete(ADMIN_SESSION_COOKIE)
  return res
}
