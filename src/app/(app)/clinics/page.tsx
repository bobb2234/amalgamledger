import Link from 'next/link'

export default function ClinicsPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-semibold text-[var(--primary)]">Locations</p><h1 className="mt-1 text-3xl font-semibold">Clinics</h1></div>
          <div className="flex gap-3"><Link href="/clinics/import" className="h-11 rounded-[10px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold">Import CSV</Link><Link href="/clinics/new" className="h-11 rounded-[10px] bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white">Add clinic</Link></div>
        </div>
        <div className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6"><p className="font-medium">No clinics are connected yet</p><p className="mt-2 text-sm text-[var(--muted)]">Add your first clinic or import up to 500 rows from CSV.</p></div>
      </div>
    </main>
  )
}
