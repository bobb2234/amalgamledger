'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createSupabaseBrowserClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) { setError(signInError.message); setLoading(false); return }

    const { data: memberships } = await supabase.from('memberships').select('org_id').limit(1)
    if (!memberships?.length) {
      const { error: workspaceError } = await supabase.rpc('create_workspace', { p_name: 'My Dental Organization', p_org_type: 'practice' })
      if (workspaceError) { setError(workspaceError.message); setLoading(false); return }
    }

    router.push('/dashboard')
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md rounded-xl border border-[var(--border)] bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-[var(--ink)]">Sign in</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Access your AmalgamLedger workspace.</p>
      <label className="mt-6 block text-sm font-medium" htmlFor="email">Email</label>
      <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      <label className="mt-4 block text-sm font-medium" htmlFor="password">Password</label>
      <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[var(--border)] px-3" />
      {error && <p role="alert" className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
      <button disabled={loading} className="mt-6 h-12 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-white disabled:opacity-60" type="submit">
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
