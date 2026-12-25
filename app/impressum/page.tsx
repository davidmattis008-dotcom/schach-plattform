import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Anbieterinformationen zu CHESSCAGE.",
};

export default function ImpressumPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:px-8 sm:py-14">
      <article className="mx-auto max-w-3xl">
        <header className="rounded-3xl border border-amber-300/15 bg-gradient-to-br from-amber-300/[0.08] via-slate-900/80 to-slate-950 p-6 shadow-2xl shadow-black/20 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">CHESSCAGE · Rechtliches</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Impressum</h1>
          <p className="mt-4 text-sm leading-7 text-slate-300">Anbieterinformationen und Kontaktmöglichkeiten.</p>
          <p className="mt-5 text-xs font-medium text-slate-400">Zuletzt geändert: 25. Dezember 2026</p>
        </header>

        <div className="mt-6 space-y-5">
          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Angaben gemäß § 5 DDG</h2>
            <address className="mt-3 text-sm leading-7 text-slate-300 not-italic">
              Verantwortlicher: David Mattis Bickle<br />
              c/o Adressgeber<br />
              #2516<br />
              An der Alten Ziegelei 38<br />
              48157 Münster
            </address>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Kontakt</h2>
            <div className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
              <p>
                Verantwortlicher und rechtliche Anliegen:{" "}
                <a href="mailto:contact.davidbickle@gmail.com" className="text-amber-200 underline underline-offset-4">contact.davidbickle@gmail.com</a>
              </p>
              <p>
                Allgemeiner ChessCage-Kontakt:{" "}
                <a href="mailto:chesscagecom@gmail.com" className="text-amber-200 underline underline-offset-4">chesscagecom@gmail.com</a>
              </p>
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}
