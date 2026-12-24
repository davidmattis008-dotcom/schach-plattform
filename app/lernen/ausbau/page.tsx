import Link from "next/link";

export default async function TrainingConstructionPage({
  searchParams,
}: {
  searchParams: Promise<{ bereich?: string }>;
}) {
  const params = await searchParams;
  const area = params.bereich?.trim() || "Training";

  return (
    <main className="min-h-screen px-4 py-10 text-white sm:px-8 sm:py-14">
      <section className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-[#d4af37]/20 bg-[linear-gradient(145deg,#17191a,#0d0f10)] p-6 shadow-2xl shadow-black/30 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d4af37]">TRAINING · IN AUSBAU</p>
        <div className="mt-7 flex min-h-52 items-center justify-center rounded-3xl border border-white/[0.07] bg-black/20">
          <div className="training-construction__orbit">
            <span aria-hidden="true" className="training-construction__piece">♞</span>
          </div>
        </div>
        <h1 className="mt-7 text-3xl font-bold">{area}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-400">
          Dieser Trainingsbereich befindet sich noch im Aufbau. Die Inhalte werden später mit Lektionen, Aufgaben und Auswertungen ergänzt.
        </p>
        <Link href="/lernen" className="mt-7 inline-flex min-h-11 items-center rounded-xl border border-[#d4af37]/35 px-5 py-2.5 text-sm font-bold text-[#edcf65] transition hover:bg-[#d4af37]/10">
          ← Zurück zum Training
        </Link>
      </section>
    </main>
  );
}
