import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json({ ok: false, message: 'Generation is blocked until a complete report passes server-side validation.' }, { status: 422 })
}
