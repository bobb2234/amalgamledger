'use client'

export default function StaffPage() {
  return <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10"><div className="mx-auto max-w-4xl"><p className="text-sm font-semibold text-[var(--primary)]">Annual training</p><h1 className="mt-1 text-3xl font-semibold">Staff & BMP attestations</h1><div className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6"><label className="text-sm font-medium">Staff name<input className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label><button className="mt-5 h-11 rounded-[10px] bg-[var(--primary)] px-4 font-semibold text-white">Create attestation request</button></div></div></main>
}
