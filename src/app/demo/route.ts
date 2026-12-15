import { NextResponse } from 'next/server'

export function GET(request: Request) {
  const url = new URL('/dashboard', request.url)
  url.searchParams.set('demo', 'Bright-Smile-Dental-Group')
  return NextResponse.redirect(url)
}
