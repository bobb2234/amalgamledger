import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  MapPin,
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Image
            src="/icon.svg"
            alt=""
            width="36"
            height="36"
            className="h-9 w-9 rounded-[10px]"
          />
          AmalgamLedger
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden text-sm font-medium sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/demo"
            className="rounded-[10px] bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Try the live demo
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 md:grid-cols-[1.05fr_.95fr] md:pt-24">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-[var(--primary)]">
            Built around 40 CFR Part 441
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Your amalgam separator records. Always audit-ready.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--muted)]">
            Track maintenance, manifests and training across every clinic — and
            generate an inspector-ready binder in seconds.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/demo"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-5 font-semibold text-white"
            >
              Try the live demo{" "}
              <ArrowRight size={18} />
            </Link>
            <Link
              href="#early-access"
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-[var(--border)] px-5 font-semibold"
            >
              Join early access
            </Link>
          </div>
          <p className="mt-5 text-sm text-[var(--muted)]">
            No patient data collected. No authority submissions.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 shadow-[0_24px_70px_rgba(11,27,34,.10)]">
          <div className="rounded-[10px] border border-[var(--border)] bg-white">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div>
                <p className="text-sm text-[var(--muted)]">
                  Bright Smile Dental Group
                </p>
                <p className="mt-1 font-semibold">24 clinics</p>
              </div>
              <span className="rounded-full bg-[#EAF4ED] px-3 py-1 text-sm font-semibold text-[var(--ok)]">
                On track
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 p-5">
              {[
                ["16", "Green"],
                ["5", "Needs attention"],
                ["3", "Action required"],
              ].map(([count, label], i) => (
                <div
                  key={label}
                  className="rounded-[10px] border border-[var(--border)] p-4"
                >
                  <div
                    className={`mb-3 h-2 w-2 rounded-full ${
                      i === 0
                        ? "bg-[var(--ok)]"
                        : i === 1
                        ? "bg-[var(--warn)]"
                        : "bg-[var(--danger)]"
                    }`}
                  />
                  <p className="text-xl font-semibold">{count}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{label}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-[var(--border)] p-5">
              <div className="flex items-center gap-3 rounded-[10px] bg-[var(--bg)] p-4">
                <FileText className="text-[var(--primary)]" size={20} />
                <div>
                  <p className="text-sm font-semibold">Inspector binder</p>
                  <p className="text-xs text-[var(--muted)]">
                    Indexed • 3-year range • integrity seal
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--bg)] px-6 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {[
            [
              LayoutDashboard,
              "See every clinic instantly",
              "A calm control plane makes green, yellow and red status clear across all locations.",
            ],
            [
              CheckCircle2,
              "Keep proof in one place",
              "Photo-proofed maintenance, recycling manifests and staff attestations stay organized.",
            ],
            [
              MapPin,
              "Build the binder in seconds",
              "Generate an indexed PDF package with a clear compliance snapshot and audit trail excerpt.",
            ],
          ].map(([Icon, title, text]) => {
            const IconComponent = Icon as typeof LayoutDashboard;
            return (
              <article
                key={title as string}
                className="rounded-xl border border-[var(--border)] bg-white p-6"
              >
                <IconComponent className="text-[var(--primary)]" />
                <h2 className="mt-5 font-semibold">{title as string}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {text as string}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="early-access" className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid items-end gap-8 rounded-xl border border-[var(--border)] bg-[var(--ink)] p-8 text-white md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="text-sm text-teal-200">Early access</p>
            <h2 className="mt-2 text-3xl font-semibold">
              Make the binder the easy part.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Join the waitlist for AmalgamLedger. Local authority requirements
              vary; we help you organize and prepare.
            </p>
          </div>
          <form
            className="flex flex-col gap-3 sm:flex-row"
            action="/api/waitlist"
            method="post"
          >
            <input
              aria-label="Email"
              name="email"
              type="email"
              required
              placeholder="work@email.com"
              className="h-12 w-full rounded-[10px] border border-white/20 bg-white/10 px-4 outline-none sm:w-64"
            />
            <button
              type="submit"
              className="h-12 rounded-[10px] bg-white px-5 font-semibold text-[var(--ink)]"
            >
              Join waitlist
            </button>
          </form>
        </div>
        <p className="mt-8 text-xs leading-5 text-[var(--muted)]">
          AmalgamLedger helps prepare and organize compliance records. It is not
          legal advice. The facility&apos;s authorized representative is responsible
          for accuracy and for meeting 40 CFR Part 441 and local requirements.
        </p>
      </section>
    </main>
  );
}
