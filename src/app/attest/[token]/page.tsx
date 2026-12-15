'use client'

import { useState } from 'react'

export default function PublicAttestationPage({ params }: { params: Promise<{ token: string }> }) {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    const form = new FormData(event.currentTarget)
    const answers = {
      waste_collected_and_recycled: form.get('waste') === 'on',
      approved_cleaners_only: form.get('cleaners') === 'on',
      procedures_understood: form.get('procedures') === 'on',
    }
    const { token } = await params
    const response = await fetch(`/api/attest/${encodeURIComponent(token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ typedName: String(form.get('typedName') ?? ''), answers }) })
    const result = await response.json().catch(() => ({ ok: false, message: 'Could not submit attestation.' }))
    if (!response.ok || !result.ok) { setError(result.message); return }
    setSubmitted(true)
  }

  if (submitted) return <main className="grid min-h-screen place-items-center bg-[var(--bg)] p-6"><div className="max-w-md rounded-xl border border-[var(--border)] bg-white p-8 text-center"><h1 className="text-2xl font-semibold">Thank you</h1><p className="mt-3 text-sm text-[var(--muted)]">Your attestation was submitted.</p></div></main>
  return <main className="min-h-screen bg-[var(--bg)] p-4 md:grid md:place-items-center"><form onSubmit={submit} className="mx-auto mt-4 max-w-xl rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm md:mt-0"><p className="text-sm font-semibold text-[var(--primary)]">BMP training attestation</p><h1 className="mt-2 text-2xl font-semibold">Dental office checklist</h1><div className="mt-6 space-y-4 text-sm"><label className="flex gap-3"><input name="waste" type="checkbox" required /> Waste amalgam is collected and recycled, not discharged.</label><label className="flex gap-3"><input name="cleaners" type="checkbox" required /> Oxidizing or acidic line cleaners are not used outside the approved pH range.</label><label className="flex gap-3"><input name="procedures" type="checkbox" required /> I understand the separator and line-cleaning procedures used in this office.</label></div><label className="mt-6 block text-sm font-medium">Typed name<input name="typedName" required className="mt-2 h-12 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>{error && <p role="alert" className="mt-4 text-sm text-[var(--danger)]">{error}</p>}<button type="submit" className="mt-6 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white">Submit attestation</button></form></main>
}
