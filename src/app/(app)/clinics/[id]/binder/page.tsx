'use client'

import { useState } from 'react'

export default function BinderPage({ params }: { params: Promise<{ id: string }> }) {
  const [mode, setMode] = useState<'summary'|'full'>('summary')
  const [status, setStatus] = useState<string | null>(null)

  async function generate() {
    setStatus('Generating binder…')
    const { id } = await params
    try {
      const response = await fetch(`/api/clinics/${encodeURIComponent(id)}/binder`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode }) })
      const result = await response.json().catch(() => ({ ok: false, message: 'Could not generate binder.' }))
      setStatus(response.ok && result.ok ? `Binder generated. ${result.sha256}` : result.message)
    } catch {
      setStatus('Could not generate binder.')
    }
  }

  return <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10"><div className="mx-auto max-w-4xl"><p className="text-sm font-semibold text-[var(--primary)]">Inspector package</p><h1 className="mt-1 text-3xl font-semibold">Audit binder</h1><div className="mt-8 grid gap-6 md:grid-cols-[1fr_280px]"><section className="rounded-xl border border-[var(--border)] bg-white p-6"><h2 className="font-semibold">Binder contents</h2><ol className="mt-4 space-y-3 text-sm text-[var(--muted)]"><li>1. Cover and compliance snapshot</li><li>2. Facility and ownership history</li><li>3. OTCR and filing proof</li><li>4. Equipment and documents</li><li>5. Maintenance and manifests</li><li>6. Training and audit trail</li></ol></section><aside className="h-fit rounded-xl border border-[var(--border)] bg-white p-5"><label className="block text-sm font-medium">Mode<select value={mode} onChange={(event) => setMode(event.target.value as 'summary'|'full')} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="summary">Summary</option><option value="full">Full</option></select></label><button onClick={generate} className="mt-5 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white">Generate binder</button>{status && <p role="status" className="mt-4 break-all text-sm text-[var(--muted)]">{status}</p>}</aside></div></div></main>
}
