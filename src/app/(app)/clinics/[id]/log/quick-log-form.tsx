'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

async function sha256(file: File) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function QuickLogForm({ clinicId }: { clinicId: string }) {
  const [message, setMessage] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('Saving entry…')
    const form = new FormData(event.currentTarget)
    const supabase = createSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setMessage('Sign in to save a maintenance entry.'); return }

    const { data: clinic } = await supabase.from('clinics').select('org_id').eq('id', clinicId).single()
    if (!clinic) { setMessage('Clinic not found or access denied.'); return }

    const photo = form.get('photo') as File | null
    if (!photo || photo.size === 0) { setMessage('Photo proof is required.'); return }

    const hash = await sha256(photo)
    const safeName = photo.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${clinic.org_id}/${clinicId}/maintenance/${crypto.randomUUID()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from('photos').upload(storagePath, photo, { contentType: photo.type, upsert: false })
    if (uploadError) { setMessage(uploadError.message); return }

    const { data: document, error: documentError } = await supabase.from('documents').insert({
      org_id: clinic.org_id,
      clinic_id: clinicId,
      kind: 'photo',
      storage_bucket: 'photos',
      storage_path: storagePath,
      original_filename: photo.name,
      mime: photo.type,
      bytes: photo.size,
      sha256: hash,
      device_captured_at: new Date().toISOString(),
      uploaded_by: user.id,
    }).select('id').single()
    if (documentError || !document) { setMessage(documentError?.message ?? 'Could not create document record.'); return }

    const { error } = await supabase.from('maintenance_events').insert({
      org_id: clinic.org_id,
      clinic_id: clinicId,
      kind: String(form.get('kind') ?? 'inspection'),
      performed_on: String(form.get('performedOn') ?? ''),
      performed_by_name: String(form.get('performedBy') ?? '').trim(),
      result: String(form.get('result') ?? 'ok'),
      notes: String(form.get('notes') ?? '').trim() || null,
      photo_doc_ids: [document.id],
      recorded_by: user.id,
    })

    setMessage(error?.message ?? 'Maintenance entry saved with photo proof.')
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">Event type<select name="kind" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="inspection">inspection</option><option value="canister_replacement">canister_replacement</option><option value="repair">repair</option><option value="replacement">replacement</option><option value="trap_cleaning">trap_cleaning</option><option value="line_cleaner_check">line_cleaner_check</option></select></label>
        <label className="text-sm font-medium">Performed on<input required type="date" name="performedOn" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">Performed by<input required name="performedBy" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label>
        <label className="text-sm font-medium">Result<select name="result" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="ok">OK</option><option value="issue_found">Issue found</option><option value="repaired">Repaired</option></select></label>
        <label className="text-sm font-medium sm:col-span-2">Notes<textarea name="notes" rows={3} className="mt-2 w-full rounded-[10px] border border-[var(--border)] px-3 py-2" /></label>
        <label className="text-sm font-medium sm:col-span-2">Photo proof<input required type="file" name="photo" accept="image/jpeg,image/png,image/webp" capture="environment" className="mt-2 block w-full text-sm" /></label>
      </div>
      <p className="mt-4 text-xs leading-5 text-[var(--muted)]">Do not upload documents containing patient information.</p>
      {message && <p role="status" className="mt-4 text-sm text-[var(--muted)]">{message}</p>}
      <div className="mt-6 flex justify-end"><button type="submit" className="h-12 w-full rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white sm:w-auto">Save entry</button></div>
    </form>
  )
}
