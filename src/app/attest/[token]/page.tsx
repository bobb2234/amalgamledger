'use client'

import { useState } from 'react'

export default function PublicAttestationPage() {
  const [submitted, setSubmitted] = useState(false)
  if (submitted) return <main className="grid min-h-screen place-items-center bg-[var(--bg)] p-6"><div className="max-w-md rounded-xl border border-[var(--border)] bg-white p-8 text-center"><h1 className="text-2xl font-semibold">Thank you</h1><p className="mt-3 text-sm text-[var(--muted)]">Your attestation was submitted.</p></div></main>
  return <main className="min-h-screen bg-[var(--bg)] p-4 md:grid md:place-items-center"><form onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }} className="mx-auto mt-4 max-w-xl rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm md:mt-0"><p className="text-sm font-semibold text-[var(--primary)]">BMP training attestation</p><h1 className="mt-2 text-2xl font-semibold">Dental office checklist</h1><div className="mt-6 space-y-4 text-sm"><label className="flex gap-3"><input type="checkbox" required /> Waste amalgam is collected and recycled, not discharged.</label><label className="flex gap-3"><input type="checkbox" required /> Oxidizing or acidic line cleaners are not used outside the approved pH range.</label><label className="flex gap-3"><input type="checkbox" required /> I understand the separator and line-cleaning procedures used in this office.</label></div><label className="mt-6 block text-sm font-medium">Typed name<input required className="mt-2 h-12 w-full rounded-[10px] border border-[var(--border)] px-3" /></label><button type="submit" className="mt-6 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white">Submit attestation</button></form></main>
}
