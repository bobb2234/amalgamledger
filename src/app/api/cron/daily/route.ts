import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
  }
  return NextResponse.json({ ok: true, processedOrganizations: 0, cursor: null })
}
