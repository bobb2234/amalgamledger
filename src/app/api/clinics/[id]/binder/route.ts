import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({})) as { mode?: string }
  if (!['summary', 'full'].includes(body.mode ?? '')) return NextResponse.json({ ok: false, message: 'Mode must be summary or full.' }, { status: 400 })
  return NextResponse.json({ ok: true, message: 'Binder generation will use server snapshots and signed storage URLs.' })
}
