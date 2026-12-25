import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { uploadToCloudinary } from '@/lib/cloudinary'

export async function POST(req) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Please select an image file.' }, { status: 400 })
    }
    if (!String(file.type || '').startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 })
    }
    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be smaller than 6MB.' }, { status: 400 })
    }

    const uploaded = await uploadToCloudinary(file, 'edp-hydropower/site')
    return NextResponse.json({ ok: true, url: uploaded.url })
  } catch (err) {
    console.error('Admin image upload error:', err)
    return NextResponse.json({ error: err?.message || 'Image upload failed.' }, { status: 500 })
  }
}
