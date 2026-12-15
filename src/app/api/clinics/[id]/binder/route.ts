import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createElement } from 'react'
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from '@react-pdf/renderer'

const styles = StyleSheet.create({ page: { padding: 36, fontSize: 10, color: '#0B1B22' }, title: { fontSize: 18, marginBottom: 12 }, section: { marginTop: 10, padding: 10, borderWidth: 1, borderColor: '#DCE3E7' } })

function BinderDocument({ clinicId, mode }: { clinicId: string; mode: 'summary'|'full' }) {
  return createElement(Document, null,
    createElement(Page, { size: 'A4', style: styles.page },
      createElement(Text, { style: styles.title }, 'AmalgamLedger Inspector Binder'),
      createElement(View, { style: styles.section },
        createElement(Text, null, `Clinic: ${clinicId}`),
        createElement(Text, null, `Mode: ${mode}`)
      ),
      createElement(View, { style: styles.section },
        createElement(Text, null, 'Contents'),
        createElement(Text, null, '1. Compliance snapshot'),
        createElement(Text, null, '2. Facility and ownership history'),
        createElement(Text, null, '3. Equipment and certifications'),
        createElement(Text, null, '4. Maintenance and manifests'),
        createElement(Text, null, '5. Staff attestations'),
        createElement(Text, null, '6. Audit trail verification')
      )
    )
  )
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await request.json().catch(() => ({})) as { mode?: 'summary'|'full' }
  if (!body.mode || !['summary', 'full'].includes(body.mode)) {
    return NextResponse.json({ ok: false, message: 'Mode must be summary or full.' }, { status: 400 })
  }

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: clinic } = await admin.from('clinics').select('id,org_id').eq('id', id).maybeSingle()
  if (!clinic) return NextResponse.json({ ok: false, message: 'Clinic was not found.' }, { status: 404 })

  const pdf = await renderToBuffer(BinderDocument({ clinicId: id, mode: body.mode }))
  const sha = await crypto.subtle.digest('SHA-256', Uint8Array.from(pdf))
  const pdfSha256 = Array.from(new Uint8Array(sha)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  const storagePath = `${clinic.org_id}/${id}/binders/${crypto.randomUUID()}.pdf`

  const upload = await admin.storage.from('binders').upload(storagePath, pdf, { contentType: 'application/pdf', upsert: false })
  if (upload.error) return NextResponse.json({ ok: false, message: upload.error.message }, { status: 500 })

  const document = await admin.from('documents').insert({ org_id: clinic.org_id, clinic_id: id, kind: 'binder', storage_bucket: 'binders', storage_path: storagePath, original_filename: `binder-${id}.pdf`, mime: 'application/pdf', bytes: pdf.byteLength, sha256: pdfSha256 }).select('id').single()
  if (document.error) return NextResponse.json({ ok: false, message: document.error.message }, { status: 500 })

  const audit = await admin.from('audit_events').select('hash').eq('org_id', clinic.org_id).order('id', { ascending: false }).limit(1).maybeSingle()
  const rangeEnd = new Date().toISOString().slice(0, 10)
  const rangeStart = new Date(Date.now() - 3 * 365 * 86400000).toISOString().slice(0, 10)
  const statusSnapshot = { clinicId: id, mode: body.mode, generatedAt: new Date().toISOString() }

  const version = await admin.from('binder_versions').insert({ org_id: clinic.org_id, clinic_id: id, range_start: rangeStart, range_end: rangeEnd, mode: body.mode, ruleset_version: '2026-12-15.mvp', status_snapshot: statusSnapshot, audit_chain_head: audit.data?.hash ?? '', document_id: document.data.id, pdf_sha256: pdfSha256 }).select('id').single()
  if (version.error) return NextResponse.json({ ok: false, message: version.error.message }, { status: 500 })

  return NextResponse.json({ ok: true, documentId: document.data.id, versionId: version.data.id, sha256: pdfSha256 })
}
