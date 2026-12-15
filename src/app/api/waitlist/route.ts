import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  let body: { email?: string; org_size?: string; state?: string; ref?: string } = {}
  const contentType = request.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    body = await request.json().catch(() => ({}))
  } else {
    const form = await request.formData()
    body = {
      email: typeof form.get('email') === 'string' ? String(form.get('email')) : undefined,
      org_size: typeof form.get('orgSize') === 'string' ? String(form.get('orgSize')) : undefined,
      state: typeof form.get('state') === 'string' ? String(form.get('state')).slice(0, 2).toUpperCase() : undefined,
      ref: typeof form.get('ref') === 'string' ? String(form.get('ref')) : undefined,
    }
  }

  const email = body.email?.trim()
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, message: 'Enter a valid email.' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )

  const { error } = await supabase.from('waitlist').insert({
    email,
    org_size: body.org_size?.slice(0, 50),
    state: body.state,
    ref: body.ref?.slice(0, 100),
  })

  if (error) {
    return NextResponse.json({ ok: false, message: 'Waitlist submission could not be saved.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true, message: 'Added to the early-access waitlist.' })
}
