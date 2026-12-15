'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [organization, setOrganization] = useState('')
  const [orgType, setOrgType] = useState<'practice'|'dso'|'consultant'>('practice')
  const [message, setMessage] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    const supabase = createSupabaseBrowserClient()
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) { setMessage(error.message); return }

    if (data.session) {
      const { error: workspaceError } = await supabase.rpc('create_workspace', { p_name: organization.trim(), p_org_type: orgType })
      if (workspaceError) { setMessage(workspaceError.message); return }
      setMessage('Workspace created. You can now sign in.')
      return
    }

    setMessage('Check your email to confirm your account. Then sign in; your workspace will be created automatically.')
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md rounded-xl border border-[var(--border)] bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <label className="mt-6 block text-sm font-medium" htmlFor="organization">Organization name</label>
      <input id="organization" required minLength={2} value={organization} onChange={(e) => setOrganization(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      <label className="mt-4 block text-sm font-medium" htmlFor="orgType">Organization type</label>
      <select id="orgType" value={orgType} onChange={(e) => setOrgType(e.target.value as 'practice'|'dso'|'consultant')} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3"><option value="practice">Practice</option><option value="dso">DSO</option><option value="consultant">Consultant</option></select>
      <label className="mt-4 block text-sm font-medium" htmlFor="email">Email</label>
      <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      <label className="mt-4 block text-sm font-medium" htmlFor="password">Password</label>
      <input id="password" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      {message && <p role="status" className="mt-4 text-sm text-[var(--muted)]">{message}</p>}
      <button className="mt-6 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white" type="submit">Create account</button>
    </form>
  )
}
