import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  let email: string | undefined
  const contentType = request.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    email = (await request.json().catch(() => ({})) as { email?: string }).email
  } else {
    const form = await request.formData()
    email = typeof form.get('email') === 'string' ? String(form.get('email')) : undefined
  }
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, message: 'Enter a valid email.' }, { status: 400 })
  }
  return NextResponse.json({ ok: true, message: 'Added to the early-access waitlist.' })
}
