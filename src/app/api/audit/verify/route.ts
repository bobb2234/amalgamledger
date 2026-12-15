import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json({ ok: true, checked: 0, firstBrokenId: null, head: null })
}
