import Link from "next/link";

const trainingItems = [
  { title: "Eröffnungen", eyebrow: "POSITION & PLAN", symbol: "board", href: "/lernen/ausbau" },
  { title: "Mattsetzen", eyebrow: "TECHNIK & PRÄZISION", symbol: "crown", href: "/lernen/ausbau" },
  { title: "Endspiele", eyebrow: "UMSETZUNG", symbol: "king", href: "/lernen/ausbau" },
  { title: "Basics", eyebrow: "REGELN & GRUNDLAGEN", symbol: "book", href: "/lernen/ausbau" },
  { title: "Taktik", eyebrow: "MUSTER ERKENNEN", symbol: "spark", href: "/lernen/ausbau" },
];

function TrainingArtwork({ symbol }: { symbol: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 140" fill="none" className="training-card__art">
      <ellipse cx="90" cy="118" rx="58" ry="8" fill="#050606" fillOpacity=".55" />
      {symbol === "board" && (
        <g transform="rotate(-8 90 70)">
          <rect x="44" y="28" width="92" height="92" rx="8" fill="#17191a" stroke="currentColor" strokeWidth="3" />
          {Array.from({ length: 6 }).map((_, row) =>
            Array.from({ length: 6 }).map((_, column) => (
              <rect key={`${row}-${column}`} x={47 + column * 14.6} y={31 + row * 14.6} width="14.6" height="14.6" fill={(row + column) % 2 ? "currentColor" : "#090a0b"} fillOpacity={(row + column) % 2 ? ".18" : "1"} />
            )),
          )}
        </g>
      )}
      {symbol === "crown" && (
        <>
          <path d="m48 92 12-42 25 27 26-27 13 42H48Z" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
          <path d="M52 92h68l-7 18H59l-7-18Z" fill="currentColor" fillOpacity=".28" stroke="currentColor" strokeWidth="4" />
        </>
      )}
      {symbol === "king" && (
        <>
          <path d="M90 24v28M78 38h24" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path d="M58 66c0-14 14-24 32-24s32 10 32 24l-9 40H67l-9-40Z" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="4" />
          <path d="M61 106h58" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {symbol === "book" && (
        <>
          <path d="M34 39c25-8 43-1 56 10v67c-13-11-31-18-56-10V39Z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
          <path d="M146 39c-25-8-43-1-56 10v67c13-11 31-18 56-10V39Z" fill="currentColor" fillOpacity=".22" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        </>
      )}
      {symbol === "spark" && (
        <>
          <path d="m90 24 12 44 44 12-44 12-12 44-12-44-44-12 44-12 12-44Z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="3" />
          <circle cx="90" cy="80" r="15" fill="currentColor" fillOpacity=".42" stroke="currentColor" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

export default function LearningPage() {
  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <section aria-labelledby="training-title">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d4af37]">ChessCage Akademie</p>
          <h1 id="training-title" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Training</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-400">Wähle einen Bereich. Die Lernmodule werden Schritt für Schritt freigeschaltet.</p>
          <nav aria-label="Trainingsbereiche" className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trainingItems.map((item) => (
              <Link
                key={item.title}
                href={`${item.href}?bereich=${encodeURIComponent(item.title)}`}
                className="training-card group relative min-h-56 overflow-hidden rounded-[1.75rem] border border-white/[0.08] p-5 text-left"
              >
                <span className="absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/35 to-transparent" />
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c7ad5e]">{item.eyebrow}</p>
                <h2 className="mt-2 text-2xl font-bold">{item.title}</h2>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <span className="training-card__status">Bald verfügbar</span>
                  <TrainingArtwork symbol={item.symbol} />
                </div>
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </main>
  );
}
