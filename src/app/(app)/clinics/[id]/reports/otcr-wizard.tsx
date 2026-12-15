'use client'

import { useMemo, useState } from 'react'
import { isGenerationAllowed, type OtcrInput } from '@/lib/rules/otcr/validate'

export function OtcrWizard({ clinicId }: { clinicId: string }) {
  const [step, setStep] = useState(1)
  const [bmpWaste, setBmpWaste] = useState(false)
  const [bmpCleaners, setBmpCleaners] = useState(false)
  const [signature, setSignature] = useState(false)
  const [generateStatus, setGenerateStatus] = useState<string | null>(null)
  const preview = useMemo<OtcrInput>(() => ({ kind: 'initial', facilityName: 'Test Dental', physicalAddress: '1 Main St', mailingAddress: 'PO Box 1', phone: '555-123-4567', email: 'office@example.com', ownerNames: ['Owner'], operatorNames: ['Operator'], profile: 'places_or_removes', wastewaterDestination: 'potw', chairCount: 4, separators: [], bmpWasteAmalgamCertified: bmpWaste, bmpLineCleanersCertified: bmpCleaners, recyclerName: undefined, signerName: 'Authorized Representative', signerTitle: 'Owner', signerCapacity: 'corporate_officer', signaturePresent: signature, signedDate: '2026-12-15' }), [bmpWaste, bmpCleaners, signature])
  const validation = isGenerationAllowed(preview, '2026-12-15')

  async function generateOtcr() {
    setGenerateStatus('Preparing OTCR…')
    try {
      const response = await fetch(`/api/reports/${encodeURIComponent(clinicId)}/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(preview) })
      const result = await response.json().catch(() => ({ ok: false, message: 'Could not generate OTCR.' }))
      setGenerateStatus(response.ok && result.ok ? `OTCR generated. ${result.sha256}` : result.message)
    } catch {
      setGenerateStatus('Could not generate OTCR.')
    }
  }

  return <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
    <section className="rounded-xl border border-[var(--border)] bg-white p-6"><div className="flex items-center gap-2 text-sm text-[var(--muted)]">{[1,2,3,4,5].map((item) => <span key={item} className={`grid h-8 w-8 place-items-center rounded-full ${step === item ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)]'}`}>{item}</span>)}</div>
    {step === 1 && <div className="mt-6"><h2 className="text-xl font-semibold">Applicability & authority</h2><p className="mt-2 text-sm text-[var(--muted)]">Confirm the sewer destination and Control Authority before review.</p><label className="mt-5 block text-sm font-medium">Control Authority<input className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" placeholder="Search or add authority" /></label></div>}
    {step === 2 && <div className="mt-6"><h2 className="text-xl font-semibold">Facility & ownership</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Facility name<input defaultValue="Test Dental" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label><label className="text-sm font-medium">Owner name<input defaultValue="Owner" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label></div></div>}
    {step === 3 && <div className="mt-6"><h2 className="text-xl font-semibold">Equipment</h2><p className="mt-3 rounded-[10px] bg-[var(--bg)] p-4 text-sm text-[var(--muted)]">Add at least one separator or equivalent device before generation.</p></div>}
    {step === 4 && <div className="mt-6"><h2 className="text-xl font-semibold">BMP certifications</h2><div className="mt-5 space-y-4 text-sm"><label className="flex gap-3"><input type="checkbox" checked={bmpWaste} onChange={(event) => setBmpWaste(event.target.checked)} />Waste amalgam is collected and recycled, not discharged.</label><label className="flex gap-3"><input type="checkbox" checked={bmpCleaners} onChange={(event) => setBmpCleaners(event.target.checked)} />BMP line-cleaner certification is complete.</label></div></div>}
    {step === 5 && <div className="mt-6"><h2 className="text-xl font-semibold">Review & sign</h2><label className="mt-5 flex gap-3 text-sm"><input type="checkbox" checked={signature} onChange={(event) => setSignature(event.target.checked)} />I certify the report is accurate and sign as the authorized representative.</label></div>}
    <div className="mt-8 flex justify-between"><button disabled={step === 1} onClick={() => setStep((value) => value - 1)} className="h-11 rounded-[10px] border border-[var(--border)] px-4 text-sm font-semibold disabled:opacity-40">Back</button><button disabled={step === 5} onClick={() => setStep((value) => value + 1)} className="h-11 rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-white disabled:opacity-40">Continue</button></div>
    </section>
    <aside className="h-fit rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm font-semibold">Compliance ring</p><div className="mt-4 grid h-28 w-28 place-items-center rounded-full border-[10px] border-[var(--border)] text-center"><div><p className="text-2xl font-semibold">{validation.allowed ? 'Ready' : 'Blocked'}</p><p className="text-xs text-[var(--muted)]">{validation.issues.length} issues</p></div></div><button disabled={!validation.allowed} onClick={generateOtcr} className="mt-5 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Generate OTCR</button>{generateStatus && <p className="mt-4 text-center text-sm text-[var(--muted)]">{generateStatus}</p>}</aside>
  </div>
}
