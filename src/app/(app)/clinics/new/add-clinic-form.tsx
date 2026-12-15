'use client'

import { useState } from 'react'

export function AddClinicForm() {
  const [status, setStatus] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('Clinic validation is ready. Supabase connection is required to save.')
  }

  return (
    <form onSubmit={submit} className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">Clinic name<input required name="name" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">External ID<input name="externalId" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium sm:col-span-2">Address<input required name="address" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">City<input required name="city" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <div className="grid grid-cols-2 gap-4"><label className="text-sm font-medium">State<input required maxLength={2} name="state" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3 uppercase" /></label><label className="text-sm font-medium">ZIP<input required name="zip" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label></div>
        <label className="text-sm font-medium">Practice profile<select name="practiceProfile" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="places_or_removes">Places or removes amalgam</option><option value="no_amalgam_certified">No amalgam — certify</option><option value="exempt_specialty">Exempt specialty</option><option value="mobile_unit">Mobile unit</option><option value="no_sewer_discharge">No sewer discharge</option></select></label>
        <label className="text-sm font-medium">Wastewater destination<select name="wastewaterDestination" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="potw">POTW</option><option value="septic">Septic</option><option value="centralized_waste_treatment">Centralized waste treatment</option><option value="other">Other</option></select></label>
      </div>
      {status && <p role="status" className="mt-5 text-sm text-[var(--muted)]">{status}</p>}
      <div className="mt-6 flex justify-end"><button type="submit" className="h-12 rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white">Save clinic</button></div>
    </form>
  )
}
