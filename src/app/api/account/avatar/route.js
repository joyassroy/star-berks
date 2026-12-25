import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'Profile picture is locked to the official EDP Hydropower logo.' },
    { status: 403 }
  )
}
