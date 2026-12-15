import { OtcrWizard } from './otcr-wizard'

export const instant = false

export default async function ReportsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <main className="min-h-screen bg-[var(--bg)] p-4 md:p-10"><div className="mx-auto max-w-5xl"><p className="text-sm font-semibold text-[var(--primary)]">Reporting</p><h1 className="mt-1 text-3xl font-semibold">One-Time Compliance Report</h1><OtcrWizard clinicId={id} /></div></main>
}
