'use client'

import { useState } from 'react'

export function QuickLogForm() {
  const [message, setMessage] = useState<string | null>(null)
  function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); setMessage('Entry validated. Supabase persistence is the next connection step.') }
  return (
    <form onSubmit={submit} className="mt-6 rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">Event type<select name="kind" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option>inspection</option><option>canister_replacement</option><option>repair</option><option>replacement</option><option>trap_cleaning</option><option>line_cleaner_check</option></select></label>
        <label className="text-sm font-medium">Performed on<input required type="date" name="performedOn" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">Performed by<input required name="performedBy" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">Result<select name="result" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="ok">OK</option><option value="issue_found">Issue found</option><option value="repaired">Repaired</option></select></label>
        <label className="text-sm font-medium sm:col-span-2">Notes<textarea name="notes" rows={3} className="mt-2 w-full rounded-[10px] border border-[var(--border)] px-3 py-2" /></label>
        <label className="text-sm font-medium sm:col-span-2">Photo proof<input required type="file" accept="image/*" capture="environment" className="mt-2 block w-full text-sm" /></label>
      </div>
      <p className="mt-4 text-xs leading-5 text-[var(--muted)]">Do not upload documents containing patient information.</p>
      {message && <p role="status" className="mt-4 text-sm text-[var(--muted)]">{message}</p>}
      <div className="mt-6 flex justify-end"><button type="submit" className="h-12 w-full rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white sm:w-auto">Save entry</button></div>
    </form>
  )
}
