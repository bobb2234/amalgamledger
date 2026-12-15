import { QuickLogForm } from './quick-log-form'

export default function MaintenanceLogPage() {
  return <main className="min-h-screen bg-[var(--bg)] p-4 md:p-10"><div className="mx-auto max-w-3xl"><p className="text-sm font-semibold text-[var(--primary)]">Maintenance log</p><h1 className="mt-1 text-3xl font-semibold">Quick log</h1><QuickLogForm /></div></main>
}
