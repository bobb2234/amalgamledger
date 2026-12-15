export default function DashboardPage() {
  const states = [
    ['CA', 'green'], ['NY', 'yellow'], ['WA', 'red'], ['TX', 'green'],
    ['FL', 'yellow'], ['IL', 'green'], ['NJ', 'red'], ['OH', 'green'],
  ]
  const clinics = [
    ['Downtown Dental', 'CA', 'On track'], ['Westside Dental', 'NY', 'Needs attention'], ['Harbor Dental', 'WA', 'Action required'], ['Central Dental', 'TX', 'On track'],
  ]

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold text-[var(--primary)]">Bright Smile Dental Group</p><h1 className="mt-2 text-3xl font-semibold text-[var(--ink)]">Compliance control plane</h1></div>
          <p className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-sm text-[var(--muted)]">Demo workspace</p>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['24','Clinics'],['68%','On track'],['3','Red tasks'],['0','Binders this month']].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm"><p className="text-2xl font-semibold text-[var(--ink)]">{value}</p><p className="mt-1 text-sm text-[var(--muted)]">{label}</p></div>
          ))}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="rounded-xl border border-[var(--border)] bg-white p-5"><h2 className="font-semibold">State tile map</h2><div className="mt-4 grid grid-cols-4 gap-2">{states.map(([state, status]) => <div key={state} title={status} className={`grid aspect-square place-items-center rounded-[8px] text-xs font-semibold ${status === 'green' ? 'bg-[#DDF2E4] text-[var(--ok)]' : status === 'yellow' ? 'bg-[#F7EACF] text-[var(--warn)]' : 'bg-[#F8DEDB] text-[var(--danger)]'}`}>{state}</div>)}</div></aside>
          <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-white"><div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4"><h2 className="font-semibold">Clinics</h2><button className="rounded-[8px] border border-[var(--border)] px-3 py-2 text-sm">Filter</button></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[var(--bg)] text-[var(--muted)]"><tr><th className="p-4">Clinic</th><th className="p-4">State</th><th className="p-4">Status</th></tr></thead><tbody>{clinics.map(([name, state, status]) => <tr key={name} className="border-t border-[var(--border)]"><td className="p-4 font-medium">{name}</td><td className="p-4">{state}</td><td className="p-4">{status}</td></tr>)}</tbody></table></div></section>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm"><h2 className="font-semibold">What changed this week</h2><p className="mt-2 text-sm text-[var(--muted)]">Three inspections completed, one manifest gap resolved, and two tasks remain overdue.</p></div>
      </div>
    </main>
  )
}
