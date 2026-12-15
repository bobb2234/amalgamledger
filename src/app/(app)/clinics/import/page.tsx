'use client'

import { useState } from 'react'
import { parseClinicCsv } from '@/features/import/clinic-import'

export default function ImportClinicsPage() {
  const [preview, setPreview] = useState<ReturnType<typeof parseClinicCsv> | null>(null)

  async function loadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setPreview(parseClinicCsv(await file.text()))
  }

  const validCount = preview?.filter((item) => item.result.success).length ?? 0

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-5xl"><p className="text-sm font-semibold text-[var(--primary)]">Bulk setup</p><h1 className="mt-1 text-3xl font-semibold">Import clinics</h1>
      <div className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6"><label className="block text-sm font-medium">CSV file<input type="file" accept=".csv,text/csv" onChange={loadFile} className="mt-3 block w-full text-sm" /></label>
      {preview && <div className="mt-6"><p className="font-medium">{validCount} valid of {preview.length} rows</p><div className="mt-3 max-h-96 overflow-auto rounded-[10px] border border-[var(--border)]"><table className="w-full text-left text-sm"><thead><tr className="bg-[var(--bg)]"><th className="p-3">Row</th><th className="p-3">Clinic</th><th className="p-3">Result</th></tr></thead><tbody>{preview.map((item) => <tr key={item.index} className="border-t border-[var(--border)]"><td className="p-3">{item.index}</td><td className="p-3">{item.row.name || '—'}</td><td className="p-3">{item.result.success ? 'Valid' : item.result.error.issues.map((issue) => issue.message).join(', ')}</td></tr>)}</tbody></table></div><button disabled={validCount === 0} className="mt-5 h-12 rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white disabled:opacity-50">Commit import</button></div>}</div>
      </div>
    </main>
  )
}
