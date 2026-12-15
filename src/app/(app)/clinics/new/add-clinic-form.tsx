'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export function AddClinicForm() {
  const router = useRouter()
  const [status, setStatus] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('Saving clinic…')
    const form = new FormData(event.currentTarget)
    const supabase = createSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setStatus('Sign in to save a clinic.'); return }

    const { data: membership, error: membershipError } = await supabase.from('memberships').select('org_id').eq('user_id', user.id).limit(1).maybeSingle()
    if (membershipError || !membership) { setStatus(membershipError?.message ?? 'No workspace found. Sign in again.'); return }

    const state = String(form.get('state') ?? '').trim().toUpperCase()
    const { data, error } = await supabase.from('clinics').insert({
      org_id: membership.org_id,
      external_id: String(form.get('externalId') ?? '').trim() || null,
      name: String(form.get('name') ?? '').trim(),
      address_line1: String(form.get('address') ?? '').trim(),
      city: String(form.get('city') ?? '').trim(),
      state,
      zip: String(form.get('zip') ?? '').trim(),
      practice_profile: String(form.get('practiceProfile') ?? 'places_or_removes'),
      wastewater_destination: String(form.get('wastewaterDestination') ?? 'potw'),
    }).select('id').single()

    if (error) { setStatus(error.message); return }
    setStatus('Clinic saved.')
    router.push(`/clinics/${data.id}`)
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
