'use client'

import { useState } from 'react'
import { parseClinicCsv } from '@/features/import/clinic-import'
import type { ClinicImportRow } from '@/features/import/clinic-import'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export default function ImportClinicsPage() {
  const [preview, setPreview] = useState<ReturnType<typeof parseClinicCsv> | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  async function loadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setPreview(parseClinicCsv(await file.text()))
  }

  async function commitImport() {
    if (!preview) return
    setStatus('Importing clinics…')
    const supabase = createSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setStatus('Sign in to import clinics.'); return }
    const { data: membership } = await supabase.from('memberships').select('org_id').eq('user_id', user.id).limit(1).maybeSingle()
    if (!membership) { setStatus('No workspace found.'); return }

    const valid: ClinicImportRow[] = preview.flatMap((item) => item.result.success ? [item.result.data] : [])
    const rows = valid.map((row) => ({
      org_id: membership.org_id,
      external_id: row.external_id?.trim() || null,
      name: row.name,
      address_line1: row.address_line1,
      address_line2: row.address_line2 || null,
      city: row.city,
      state: row.state,
      zip: row.zip,
      phone: row.phone || null,
      email: row.email || null,
      practice_profile: row.practice_profile,
      wastewater_destination: row.wastewater_destination,
      amalgam_chair_count: typeof row.amalgam_chair_count === 'number' ? row.amalgam_chair_count : null,
      opened_on: row.opened_on || null,
    }))

    const { error } = await supabase.from('clinics').upsert(rows, { onConflict: 'org_id,external_id', ignoreDuplicates: false })
    setStatus(error ? error.message : `Imported ${rows.length} clinic${rows.length === 1 ? '' : 's'}.`)
  }

  const validCount = preview?.filter((item) => item.result.success).length ?? 0
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold text-[var(--primary)]">Bulk setup</p>
        <h1 className="mt-1 text-3xl font-semibold">Import clinics</h1>
        <div className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6">
          <label className="block text-sm font-medium">CSV file<input type="file" accept=".csv,text/csv" onChange={loadFile} className="mt-3 block w-full text-sm" /></label>
          {preview && <div className="mt-6"><p className="font-medium">{validCount} valid of {preview.length} rows</p><div className="mt-3 max-h-96 overflow-auto rounded-[10px] border border-[var(--border)]"><table className="w-full text-left text-sm"><thead><tr className="bg-[var(--bg)]"><th className="p-3">Row</th><th className="p-3">Clinic</th><th className="p-3">Result</th></tr></thead><tbody>{preview.map((item) => <tr key={item.index} className="border-t border-[var(--border)]"><td className="p-3">{item.index}</td><td className="p-3">{item.row.name || '—'}</td><td className="p-3">{item.result.success ? 'Valid' : item.result.error.issues.map((issue) => issue.message).join(', ')}</td></tr>)}</tbody></table></div>{status && <p role="status" className="mt-4 text-sm text-[var(--muted)]">{status}</p>}<button onClick={commitImport} disabled={validCount === 0} className="mt-5 h-12 rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white disabled:opacity-50">Commit import</button></div>}
        </div>
      </div>
    </main>
  )
}
