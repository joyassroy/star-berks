import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getMongoDb, getNextId, formatTimestamp, logAdminAudit } from '@/lib/mongo'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const title = String(body.title || '').trim()
    const text = String(body.body || '').trim()
    if (!title || !text) return NextResponse.json({ error: 'Title and body are required.' }, { status: 400 })

    const db = await getMongoDb()
    const id = await getNextId(db, 'notices')
    await db.collection('notices').insertOne({
      id,
      title,
      body: text,
      created_at: formatTimestamp(),
    })
    await logAdminAudit(db, {
      adminUsername: admin.username,
      action: 'NOTICE_CREATED',
      target: `Notice #${id}: ${title}`,
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to create notice.' }, { status: 500 })
  }
}

export async function DELETE(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = Number(searchParams.get('id'))
  if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 })

  const db = await getMongoDb()
  await db.collection('notices').deleteOne({ id })
  await logAdminAudit(db, {
    adminUsername: admin.username,
    action: 'NOTICE_DELETED',
    target: `Notice #${id}`,
  })
  return NextResponse.json({ ok: true })
}
