import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!token) return NextResponse.json({ ok: false, message: 'Invalid attestation link.' }, { status: 400 })

  const body = await request.json().catch(() => ({})) as { typedName?: string; answers?: Record<string, boolean> }
  const typedName = body.typedName?.trim()
  if (!typedName) return NextResponse.json({ ok: false, message: 'Typed name is required.' }, { status: 400 })

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )

  const tokenHash = await sha256(token)
  const { data: requestRow, error: requestError } = await admin
    .from('attestation_requests')
    .select('id,org_id,clinic_id,staff_member_id,period_year,expires_at,used_at')
    .eq('token_sha256', tokenHash)
    .maybeSingle()

  if (requestError) return NextResponse.json({ ok: false, message: 'Could not validate this link.' }, { status: 500 })
  if (!requestRow || requestRow.used_at || new Date(requestRow.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ ok: false, message: 'This attestation link is invalid or expired.' }, { status: 410 })
  }

  const { error: insertError } = await admin.from('attestations').insert({
    org_id: requestRow.org_id,
    clinic_id: requestRow.clinic_id,
    staff_member_id: requestRow.staff_member_id,
    request_id: requestRow.id,
    period_year: requestRow.period_year,
    checklist_version: 'bmp-internal-v1',
    answers: body.answers ?? {},
    typed_name: typedName,
  })

  if (insertError) return NextResponse.json({ ok: false, message: 'Attestation could not be saved.' }, { status: 500 })

  await admin.from('attestation_requests').update({ used_at: new Date().toISOString() }).eq('id', requestRow.id)
  return NextResponse.json({ ok: true, message: 'Attestation submitted.' })
}
