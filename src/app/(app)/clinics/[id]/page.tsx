import Link from 'next/link'

export default function ClinicOverviewPage() {
  const id = 'demo-clinic'
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold text-[var(--primary)]">Clinic overview</p><h1 className="mt-1 text-3xl font-semibold">Clinic {id.slice(0, 8)}</h1>
        <nav className="mt-6 flex flex-wrap gap-2 rounded-xl border border-[var(--border)] bg-white p-2"><Link className="rounded-[8px] bg-[var(--bg)] px-3 py-2 text-sm font-semibold" href={`/clinics/${id}`}>Overview</Link><Link className="rounded-[8px] px-3 py-2 text-sm" href={`/clinics/${id}/equipment`}>Equipment</Link></nav>
        <div className="mt-6 grid gap-4 md:grid-cols-3"><div className="rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm text-[var(--muted)]">Status</p><p className="mt-2 font-semibold">Needs setup</p></div><div className="rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm text-[var(--muted)]">Separators</p><p className="mt-2 font-semibold">0</p></div><div className="rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm text-[var(--muted)]">Open tasks</p><p className="mt-2 font-semibold">0</p></div></div>
      </div>
    </main>
  )
}
