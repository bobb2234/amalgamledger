import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const instant = false

export default async function ClinicOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()
  const [clinicResult, separatorsResult, tasksResult] = await Promise.all([
    supabase.from('clinics').select('id,name,city,state,status').eq('id', id).maybeSingle(),
    supabase.from('separators').select('id', { count: 'exact', head: true }).eq('clinic_id', id),
    supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('clinic_id', id).eq('state', 'open'),
  ])

  if (!clinicResult.data) {
    return <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10"><div className="mx-auto max-w-7xl"><h1 className="text-3xl font-semibold">Clinic unavailable</h1><p className="mt-3 text-[var(--muted)]">This clinic was not found or you do not have access.</p></div></main>
  }

  const clinic = clinicResult.data
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold text-[var(--primary)]">Clinic overview</p><h1 className="mt-1 text-3xl font-semibold">{clinic.name}</h1><p className="mt-2 text-sm text-[var(--muted)]">{clinic.city}, {clinic.state}</p>
        <nav className="mt-6 flex flex-wrap gap-2 rounded-xl border border-[var(--border)] bg-white p-2"><Link className="rounded-[8px] bg-[var(--bg)] px-3 py-2 text-sm font-semibold" href={`/clinics/${id}`}>Overview</Link><Link className="rounded-[8px] px-3 py-2 text-sm" href={`/clinics/${id}/equipment`}>Equipment</Link><Link className="rounded-[8px] px-3 py-2 text-sm" href={`/clinics/${id}/log`}>Maintenance log</Link><Link className="rounded-[8px] px-3 py-2 text-sm" href={`/clinics/${id}/manifests`}>Manifests</Link></nav>
        <div className="mt-6 grid gap-4 md:grid-cols-3"><div className="rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm text-[var(--muted)]">Status</p><p className="mt-2 font-semibold">{clinic.status}</p></div><div className="rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm text-[var(--muted)]">Separators</p><p className="mt-2 font-semibold">{separatorsResult.count ?? 0}</p></div><div className="rounded-xl border border-[var(--border)] bg-white p-5"><p className="text-sm text-[var(--muted)]">Open tasks</p><p className="mt-2 font-semibold">{tasksResult.count ?? 0}</p></div></div>
      </div>
    </main>
  )
}
