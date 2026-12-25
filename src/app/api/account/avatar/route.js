import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getMongoDb } from '@/lib/mongo'
import { uploadToCloudinary } from '@/lib/cloudinary'

export async function POST(req) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Please select a profile image.' }, { status: 400 })
    }
    if (!String(file.type || '').startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Profile image must be smaller than 5MB.' }, { status: 400 })
    }

    const uploaded = await uploadToCloudinary(file, 'edp-hydropower/avatars')
    const db = await getMongoDb()
    await db.collection('users').updateOne(
      { id: Number(user.id) },
      { $set: { avatar: uploaded.url } }
    )

    return NextResponse.json({ ok: true, avatar: uploaded.url })
  } catch (err) {
    console.error('Avatar upload error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to upload avatar.' }, { status: 500 })
  }
}
