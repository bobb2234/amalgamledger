export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold text-[var(--primary)]">AmalgamLedger</p>
        <h1 className="mt-2 text-3xl font-semibold text-[var(--ink)]">Compliance control plane</h1>
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['24','Clinics'],['68%','On track'],['3','Red tasks'],['0','Binders this month']].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm">
              <p className="text-2xl font-semibold text-[var(--ink)]">{value}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{label}</p>
            </div>
          ))}
        </section>
        <div className="mt-6 rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Recent activity</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Connect Supabase to populate your organization and clinic records.</p>
        </div>
      </div>
    </main>
  )
}
