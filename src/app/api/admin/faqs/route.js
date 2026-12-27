import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getNextId, logAdminAudit } from '@/lib/mongo'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const question = String(body.question || '').trim()
    const answer = String(body.answer || '').trim()
    if (!question || !answer) {
      return NextResponse.json({ error: 'Question and answer are required.' }, { status: 400 })
    }

    const db = await getMongoDb()
    const id = await getNextId(db, 'faqs')
    await db.collection('faqs').insertOne({ id, question, answer })
    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'FAQ_ADDED',
      target: `FAQ #${id}: ${question}`,
    })
    return NextResponse.json({ ok: true, id })
  } catch (err) {
    console.error('FAQ create error:', err)
    return NextResponse.json({ error: 'Failed to create FAQ.' }, { status: 500 })
  }
}

export async function DELETE(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = Number(searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 })

  const db = await getMongoDb()
  await db.collection('faqs').deleteOne({ id })
  await logAdminAudit(db, {
    adminUsername: admin.username,
    action: 'FAQ_DELETED',
    target: `FAQ #${id}`,
  })
  return NextResponse.json({ ok: true })
}
