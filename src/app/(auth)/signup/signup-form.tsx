'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.auth.signUp({ email, password })
    setMessage(error?.message ?? 'Check your email to confirm your account.')
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md rounded-xl border border-[var(--border)] bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <label className="mt-6 block text-sm font-medium" htmlFor="email">Email</label>
      <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      <label className="mt-4 block text-sm font-medium" htmlFor="password">Password</label>
      <input id="password" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      {message && <p role="status" className="mt-4 text-sm text-[var(--muted)]">{message}</p>}
      <button className="mt-6 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white" type="submit">Create account</button>
    </form>
  )
}
