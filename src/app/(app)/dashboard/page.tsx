import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const instant = false

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const [orgs, clinics, tasks] = await Promise.all([
      supabase.from('organizations').select('name').limit(1),
      supabase.from('clinics').select('id,name,state,status').order('name'),
      supabase.from('tasks').select('id,severity', { count: 'exact' }).eq('state', 'open'),
    ])

    const clinicRows = clinics.data ?? []
    const redTasks = (tasks.data ?? []).filter((task) => task.severity === 'red').length
    const green = clinicRows.filter((clinic) => clinic.status === 'active').length

    return (
      <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
        <div className="mx-auto max-w-7xl">
          <div><p className="text-sm font-semibold text-[var(--primary)]">{orgs.data?.[0]?.name ?? 'My workspace'}</p><h1 className="mt-2 text-3xl font-semibold text-[var(--ink)]">Compliance control plane</h1></div>
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[[clinicRows.length.toString(),'Clinics'],[redTasks.toString(),'Red tasks'],[green.toString(),'Active clinics'],['0','Binders this month']].map(([value,label]) => <div key={label} className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm"><p className="text-2xl font-semibold text-[var(--ink)]">{value}</p><p className="mt-1 text-sm text-[var(--muted)]">{label}</p></div>)}
          </section>
          <section className="mt-6 overflow-hidden rounded-xl border border-[var(--border)] bg-white">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4"><h2 className="font-semibold">Clinics</h2><Link href="/clinics/new" className="rounded-[8px] border border-[var(--border)] px-3 py-2 text-sm">Add clinic</Link></div>
            {clinicRows.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[var(--bg)] text-[var(--muted)]"><tr><th className="p-4">Clinic</th><th className="p-4">State</th><th className="p-4">Status</th></tr></thead><tbody>{clinicRows.map((clinic) => <tr key={clinic.id} className="border-t border-[var(--border)]"><td className="p-4"><Link className="font-medium" href={`/clinics/${clinic.id}`}>{clinic.name}</Link></td><td className="p-4">{clinic.state}</td><td className="p-4">{clinic.status}</td></tr>)}</tbody></table></div> : <p className="p-6 text-sm text-[var(--muted)]">No clinics yet. <Link className="font-semibold text-[var(--primary)]" href="/clinics/new">Add your first clinic</Link>.</p>}
          </section>
        </div>
      </main>
    )
  }

  const states = [['CA','green'],['NY','yellow'],['WA','red'],['TX','green'],['FL','yellow'],['IL','green'],['NJ','red'],['OH','green']]
  const clinics = [['Downtown Dental','CA','On track'],['Westside Dental','NY','Needs attention'],['Harbor Dental','WA','Action required'],['Central Dental','TX','On track']]

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10"><div className="mx-auto max-w-7xl"><div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold text-[var(--primary)]">Bright Smile Dental Group</p><h1 className="mt-2 text-3xl font-semibold text-[var(--ink)]">Compliance control plane</h1></div><p className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-sm text-[var(--muted)]">Demo workspace</p></div><section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['24','Clinics'],['68%','On track'],['3','Red tasks'],['0','Binders this month']].map(([value,label]) => <div key={label} className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm"><p className="text-2xl font-semibold text-[var(--ink)]">{value}</p><p className="mt-1 text-sm text-[var(--muted)]">{label}</p></div>)}</section><div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]"><aside className="rounded-xl border border-[var(--border)] bg-white p-5"><h2 className="font-semibold">State tile map</h2><div className="mt-4 grid grid-cols-4 gap-2">{states.map(([state,status]) => <div key={state} title={status} className={`grid aspect-square place-items-center rounded-[8px] text-xs font-semibold ${status === 'green'?'bg-[#DDF2E4] text-[var(--ok)]':status === 'yellow'?'bg-[#F7EACF] text-[var(--warn)]':'bg-[#F8DEDB] text-[var(--danger)]'}`}>{state}</div>)}</div></aside><section className="overflow-hidden rounded-xl border border-[var(--border)] bg-white"><div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4"><h2 className="font-semibold">Clinics</h2></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[var(--bg)] text-[var(--muted)]"><tr><th className="p-4">Clinic</th><th className="p-4">State</th><th className="p-4">Status</th></tr></thead><tbody>{clinics.map(([name,state,status]) => <tr key={name} className="border-t border-[var(--border)]"><td className="p-4 font-medium">{name}</td><td className="p-4">{state}</td><td className="p-4">{status}</td></tr>)}</tbody></table></div></section></div></div></main>
  )
}
