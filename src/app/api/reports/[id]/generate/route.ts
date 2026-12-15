import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { renderToBuffer } from '@react-pdf/renderer'
import { OtcrDocument } from '@/features/pdf/otcr-document'
import { OtcrSchema, validateOtcr } from '@/lib/rules/otcr/validate'

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await request.json().catch(() => ({}))
  const parsed = OtcrSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: 'OTCR input is incomplete.', issues: parsed.error.issues.map((item) => item.message) }, { status: 422 })
  }

  const issues = validateOtcr(parsed.data)
  if (issues.some((issue) => issue.severity === 'block')) {
    return NextResponse.json({ ok: false, message: 'OTCR generation is blocked until required evidence and certifications are complete.', issues }, { status: 422 })
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )

  const { data: clinic } = await admin.from('clinics').select('id,org_id').eq('id', id).maybeSingle()
  if (!clinic) return NextResponse.json({ ok: false, message: 'Clinic was not found.' }, { status: 404 })

  let report
  const existing = await admin.from('otcr_reports').select('*').eq('clinic_id', id).order('created_at', { ascending: false }).limit(1).maybeSingle()
  if (existing.error) return NextResponse.json({ ok: false, message: existing.error.message }, { status: 500 })
  report = existing.data

  if (!report) {
    const membership = await admin.from('memberships').select('user_id').eq('org_id', clinic.org_id).limit(1).maybeSingle()
    if (!membership.data) return NextResponse.json({ ok: false, message: 'An organization owner is required.' }, { status: 422 })
    const created = await admin.from('otcr_reports').insert({
      org_id: clinic.org_id,
      clinic_id: id,
      kind: parsed.data.kind,
      status: 'draft',
      data: parsed.data,
      created_by: membership.data.user_id,
    }).select('*').single()
    if (created.error) return NextResponse.json({ ok: false, message: created.error.message }, { status: 500 })
    report = created.data
  }

  const pdf = await renderToBuffer(OtcrDocument({ reportId: id, unverified: true }))
  const sha256 = await crypto.subtle.digest('SHA-256', Uint8Array.from(pdf))
  const pdfSha256 = Array.from(new Uint8Array(sha256)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  const storagePath = `${report.org_id}/${report.clinic_id}/otcr/${id}.pdf`

  const upload = await admin.storage.from('documents').upload(storagePath, pdf, { contentType: 'application/pdf', upsert: true })
  if (upload.error) return NextResponse.json({ ok: false, message: upload.error.message }, { status: 500 })

  const document = await admin.from('documents').insert({
    org_id: report.org_id,
    clinic_id: report.clinic_id,
    kind: 'signed_otcr',
    storage_bucket: 'documents',
    storage_path: storagePath,
    original_filename: `otcr-${id}.pdf`,
    mime: 'application/pdf',
    bytes: pdf.byteLength,
    sha256: pdfSha256,
  }).select('id').single()
  if (document.error) return NextResponse.json({ ok: false, message: document.error.message }, { status: 500 })

  const latestVersion = await admin.from('otcr_versions').select('version_no').eq('report_id', report.id).order('version_no', { ascending: false }).limit(1).maybeSingle()
  const versionNo = (latestVersion.data?.version_no ?? 0) + 1

  const version = await admin.from('otcr_versions').insert({
    report_id: report.id,
    org_id: report.org_id,
    clinic_id: report.clinic_id,
    version_no: versionNo,
    ruleset_version: '2026-12-15.mvp',
    overlay_key: 'generic',
    rules_unverified: true,
    input_snapshot: parsed.data,
    issues_snapshot: issues,
    document_id: document.data.id,
    pdf_sha256: pdfSha256,
    generated_by: report.created_by,
  }).select('id').single()
  if (version.error) return NextResponse.json({ ok: false, message: version.error.message }, { status: 500 })

  await admin.from('otcr_reports').update({ status: 'generated', data: parsed.data }).eq('id', report.id)
  return NextResponse.json({ ok: true, documentId: document.data.id, versionId: version.data.id, sha256: pdfSha256 })
}
