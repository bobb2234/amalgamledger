import { SeparatorForm } from './separator-form'

export const instant = false

export default async function EquipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-3xl"><p className="text-sm font-semibold text-[var(--primary)]">Equipment</p><h1 className="mt-1 text-3xl font-semibold">Amalgam separator</h1><SeparatorForm clinicId={id} /></div>
    </main>
  )
}
