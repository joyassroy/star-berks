import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const language = body.language === 'বাংলা' ? 'বাংলা' : 'English'
    const db = getDb()
    db.prepare('UPDATE users SET language = ? WHERE id = ?').run(language, user.id)
    return NextResponse.json({ ok: true, language })
  } catch {
    return NextResponse.json({ error: 'Failed to update language.' }, { status: 500 })
  }
}
