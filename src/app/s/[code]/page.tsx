import Link from 'next/link'

export default function SeparatorQrPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--bg)] p-6">
      <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-white p-6 text-center">
        <p className="text-sm font-semibold text-[var(--primary)]">Separator quick log</p>
        <h1 className="mt-2 text-2xl font-semibold">Separator ready</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Sign in to record maintenance for this separator.</p>
        <Link href="/login" className="mt-6 inline-flex h-12 items-center rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white">
          Sign in
        </Link>
      </div>
    </main>
  )
}
