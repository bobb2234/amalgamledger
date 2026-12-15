'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

async function sha256(file: File) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function ManifestsPage({ params }: { params: Promise<{ id: string }> }) {
  const [message, setMessage] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('Uploading manifest…')
    const { id } = await params
    const form = new FormData(event.currentTarget)
    const file = form.get('file') as File | null
    if (!file || file.size === 0) { setMessage('Choose a manifest file.'); return }

    const supabase = createSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setMessage('Sign in to upload a manifest.'); return }
    const { data: clinic } = await supabase.from('clinics').select('org_id').eq('id', id).single()
    if (!clinic) { setMessage('Clinic not found or access denied.'); return }

    const hash = await sha256(file)
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${clinic.org_id}/${id}/manifests/${crypto.randomUUID()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from('documents').upload(path, file, { contentType: file.type, upsert: false })
    if (uploadError) { setMessage(uploadError.message); return }

    const { data: document, error: documentError } = await supabase.from('documents').insert({ org_id: clinic.org_id, clinic_id: id, kind: 'manifest', storage_bucket: 'documents', storage_path: path, original_filename: file.name, mime: file.type, bytes: file.size, sha256: hash, uploaded_by: user.id }).select('id').single()
    if (documentError || !document) { setMessage(documentError?.message ?? 'Could not save document record.'); return }

    const { error } = await supabase.from('manifests').insert({ org_id: clinic.org_id, clinic_id: id, pickup_on: String(form.get('pickupOn') ?? ''), receiving_facility_name: String(form.get('facility') ?? '').trim(), receiving_facility_permit: String(form.get('permit') ?? '').trim() || null, quantity_note: String(form.get('quantity') ?? '').trim() || null, document_id: document.id, recorded_by: user.id })
    setMessage(error?.message ?? 'Manifest uploaded and saved.')
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold text-[var(--primary)]">Recycling records</p>
        <h1 className="mt-1 text-3xl font-semibold">Manifest vault</h1>
        <form onSubmit={submit} className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Pickup date
              <input required type="date" name="pickupOn" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
            </label>
            <label className="text-sm font-medium">
              Receiving facility
              <input required name="facility" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
            </label>
            <label className="text-sm font-medium">
              Facility permit
              <input name="permit" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
            </label>
            <label className="text-sm font-medium">
              Quantity note
              <input name="quantity" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Manifest file
              <input required type="file" name="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="mt-3 block w-full text-sm" />
            </label>
          </div>
          <p className="mt-4 text-xs text-[var(--muted)]">Do not upload documents containing patient information.</p>
          {message && <p role="status" className="mt-4 text-sm text-[var(--muted)]">{message}</p>}
          <button type="submit" className="mt-5 h-11 rounded-[10px] bg-[var(--primary)] px-4 font-semibold text-white">Save manifest</button>
        </form>
      </div>
    </main>
  )
}
