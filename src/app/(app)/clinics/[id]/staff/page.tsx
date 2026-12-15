'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function StaffPage({ params }: { params: Promise<{ id: string }> }) {
  const [message, setMessage] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('Creating attestation…')
    const { id } = await params
    const form = new FormData(event.currentTarget)
    const supabase = createSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setMessage('Sign in to create an attestation request.'); return }
    const { data: clinic } = await supabase.from('clinics').select('org_id').eq('id', id).single()
    if (!clinic) { setMessage('Clinic not found or access denied.'); return }

    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim() || null
    if (!name) { setMessage('Staff name is required.'); return }

    const { data: staff, error: staffError } = await supabase.from('staff_members').insert({ org_id: clinic.org_id, clinic_id: id, full_name: name, email, job_title: String(form.get('jobTitle') ?? '').trim() || null }).select('id').single()
    if (staffError || !staff) { setMessage(staffError?.message ?? 'Could not create staff member.'); return }

    const token = crypto.randomUUID()
    const tokenHash = await sha256(token)
    const periodYear = new Date().getFullYear()
    const { error } = await supabase.from('attestation_requests').insert({ org_id: clinic.org_id, clinic_id: id, staff_member_id: staff.id, period_year: periodYear, token_sha256: tokenHash, expires_at: new Date(Date.now() + 30 * 86400000).toISOString(), created_by: user.id })
    if (error) { setMessage(error.message); return }

    const link = `${window.location.origin}/attest/${token}`
    setMessage(`Attestation link created: ${link}`)
  }

  return <main className="min-h-screen bg-[var(--bg)] p-6 md:p-10"><div className="mx-auto max-w-4xl"><p className="text-sm font-semibold text-[var(--primary)]">Annual training</p><h1 className="mt-1 text-3xl font-semibold">Staff & BMP attestations</h1><form onSubmit={submit} className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6"><div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-medium">Staff name<input required name="name" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label><label className="text-sm font-medium">Job title<input name="jobTitle" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label><label className="text-sm font-medium sm:col-span-2">Email<input type="email" name="email" className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" /></label></div>{message && <p role="status" className="mt-5 break-all text-sm text-[var(--muted)]">{message}</p>}<button type="submit" className="mt-5 h-11 rounded-[10px] bg-[var(--primary)] px-4 font-semibold text-white">Create attestation request</button></form></div></main>
}
