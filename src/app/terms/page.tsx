import { APP_DISCLAIMER } from '@/lib/rules/text/disclaimer'

export default function TermsPage() {
  return <main className="mx-auto min-h-screen max-w-3xl px-6 py-16"><h1 className="text-4xl font-semibold">Terms</h1><div className="mt-8 space-y-5 text-sm leading-7 text-[var(--muted)]"><p>{APP_DISCLAIMER}</p><p>AmalgamLedger organizes records and prepares documents. It does not submit reports to authorities or guarantee audit outcomes.</p><p>The facility&apos;s authorized representative remains responsible for accuracy and filing.</p></div></main>
}
