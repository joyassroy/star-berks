import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb } from '@/lib/mongo'

const ALLOWED_LANGUAGES = ['English', 'বাংলা', 'Português']

export async function POST(req) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const language = ALLOWED_LANGUAGES.includes(body.language) ? body.language : 'English'
    const db = await getMongoDb()
    await db.collection('users').updateOne({ id: Number(user.id) }, { $set: { language } })
    return NextResponse.json({ ok: true, language })
  } catch {
    return NextResponse.json({ error: 'Failed to update language.' }, { status: 500 })
  }
}
