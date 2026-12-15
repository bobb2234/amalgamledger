'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export function SeparatorForm({ clinicId }: { clinicId: string }) {
  const [message, setMessage] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('Saving separator…')
    const form = new FormData(event.currentTarget)
    const supabase = createSupabaseBrowserClient()
    const { data: clinic } = await supabase.from('clinics').select('org_id').eq('id', clinicId).single()
    if (!clinic) { setMessage('Clinic not found or access denied.'); return }

    const { error } = await supabase.from('separators').insert({
      org_id: clinic.org_id,
      clinic_id: clinicId,
      make: String(form.get('make') ?? '').trim(),
      model: String(form.get('model') ?? '').trim(),
      certification: String(form.get('certification') ?? 'unknown'),
      installed_on: String(form.get('installedOn') ?? ''),
      grandfathered: form.get('grandfathered') === 'on',
    })

    setMessage(error?.message ?? 'Separator saved.')
  }

  return (
    <form onSubmit={submit} className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">Make<input required name="make" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">Model<input required name="model" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">Certification<select required name="certification" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="">Select</option><option value="ISO_11143">ISO 11143</option><option value="ANSI_ADA_108">ANSI/ADA 108</option><option value="equivalent_95pct">Equivalent 95% removal</option><option value="non_certified">Non-certified</option><option value="unknown">Unknown</option></select></label>
        <label className="text-sm font-medium">Installed on<input required type="date" name="installedOn" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium sm:col-span-2"><input type="checkbox" name="grandfathered" className="mr-2" />Existing separator installed before June 14, 2017 (verification required)</label>
      </div>
      {message && <p role="status" className="mt-5 text-sm text-[var(--muted)]">{message}</p>}
      <div className="mt-6 flex justify-end"><button type="submit" className="h-12 rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white">Save separator</button></div>
    </form>
  )
}
