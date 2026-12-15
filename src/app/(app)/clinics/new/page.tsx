import { AddClinicForm } from './add-clinic-form'

export default function NewClinicPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-3xl"><p className="text-sm font-semibold text-[var(--primary)]">Clinic setup</p><h1 className="mt-1 text-3xl font-semibold">Add clinic</h1><AddClinicForm /></div>
    </main>
  )
}
