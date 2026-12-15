import { NextResponse } from 'next/server'

export async function GET() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AmalgamLedger//Due Dates//EN',
    'BEGIN:VEVENT', 'UID:amalgamledger-example', 'DTSTART;VALUE=DATE:20261215', 'SUMMARY:AmalgamLedger compliance review', 'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n')
  return new NextResponse(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="amalgamledger-due-dates.ics"' } })
}
