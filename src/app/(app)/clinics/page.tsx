import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const instant = false

export default async function ClinicsPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  let clinics: Array<{ id: string; name: string; external_id: string | null; city: string; state: string }> = []
  if (user) {
    const result = await supabase.from('clinics').select('id,name,external_id,city,state').order('name')
    if (!result.error) clinics = result.data ?? []
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-semibold text-[var(--primary)]">Locations</p><h1 className="mt-1 text-3xl font-semibold">Clinics</h1></div>
          <div className="flex gap-3"><Link href="/clinics/import" className="h-11 rounded-[10px] border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold">Import CSV</Link><Link href="/clinics/new" className="h-11 rounded-[10px] bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white">Add clinic</Link></div>
        </div>
        {!user ? (
          <div className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6"><p className="font-medium">Sign in to view clinics</p><Link className="mt-3 inline-block text-sm font-semibold text-[var(--primary)]" href="/login">Open login</Link></div>
        ) : clinics.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6"><p className="font-medium">No clinics are connected yet</p><p className="mt-2 text-sm text-[var(--muted)]">Add your first clinic or import up to 500 rows from CSV.</p></div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-xl border border-[var(--border)] bg-white">
            {clinics.map((clinic) => (
              <Link key={clinic.id} href={`/clinics/${clinic.id}`} className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4 last:border-b-0">
                <div><p className="font-semibold">{clinic.name}</p><p className="mt-1 text-sm text-[var(--muted)]">{clinic.city}, {clinic.state}{clinic.external_id ? ` · ${clinic.external_id}` : ''}</p></div>
                <span className="text-sm font-semibold text-[var(--primary)]">Open</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
