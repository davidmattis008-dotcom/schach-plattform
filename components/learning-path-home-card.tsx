import Image from "next/image";
import Link from "next/link";

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none">
      <rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="12" cy="15" r="1.5" fill="#334155" />
      <path d="M12 16v2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function LearningPathHomeCard() {
  return (
    <section aria-labelledby="learning-path-heading" className="dashboard-enter" style={{ animationDelay: "70ms" }}>
      <h2 id="learning-path-heading" className="mb-3 text-xl font-bold tracking-tight text-white sm:text-2xl">Dein Lernpfad</h2>
      <Link
        href="/lernen/inselwelt"
        aria-label="Dein Lernpfad öffnen: Regeln, Mittelspiel und das verschlossene Ziel"
        className="learning-path-banner relative mb-7 block overflow-hidden rounded-2xl border border-sky-100/35 shadow-[0_18px_50px_rgba(0,0,0,.3)]"
      >
        <span className="learning-path-banner__sea" aria-hidden="true" />
        <svg aria-hidden="true" viewBox="0 0 1000 260" preserveAspectRatio="none" className="learning-path-banner__route">
          <path d="M175 146 C241 137 279 182 332 177 S424 119 498 137 S594 167 652 136 S734 104 788 134 S856 164 890 143" />
        </svg>

        <span className="learning-path-banner__island learning-path-banner__island--rules" aria-hidden="true">
          <Image src="/learning-path/island-large.jpg" alt="" fill sizes="(max-width: 640px) 30vw, 26vw" style={{ objectFit: "cover", objectPosition: "center 55%" }} />
          <span className="learning-path-banner__number">1</span>
          <span className="learning-path-banner__label">Regeln <span aria-hidden="true">✓</span></span>
        </span>
        <span className="learning-path-banner__island learning-path-banner__island--small learning-path-banner__island--small-one" aria-hidden="true">
          <Image src="/learning-path/island-step-left.jpg" alt="" fill sizes="10vw" style={{ objectFit: "cover", objectPosition: "center 52%" }} />
        </span>
        <span className="learning-path-banner__island learning-path-banner__island--middle" aria-hidden="true">
          <Image src="/learning-path/island-large.jpg" alt="" fill sizes="(max-width: 640px) 30vw, 26vw" style={{ objectFit: "cover", objectPosition: "center 55%", filter: "grayscale(1)" }} />
          <span className="learning-path-banner__flag" />
          <span className="learning-path-banner__number">2</span>
        </span>
        <span className="learning-path-banner__island learning-path-banner__island--small learning-path-banner__island--small-two" aria-hidden="true">
          <Image src="/learning-path/island-step-right.jpg" alt="" fill sizes="10vw" style={{ objectFit: "cover", objectPosition: "center 52%" }} />
        </span>
        <span className="learning-path-banner__island learning-path-banner__island--small learning-path-banner__island--small-three" aria-hidden="true">
          <Image src="/learning-path/island-step-green.jpg" alt="" fill sizes="10vw" style={{ objectFit: "cover", objectPosition: "center 52%" }} />
        </span>
        <span className="learning-path-banner__island learning-path-banner__island--goal" aria-hidden="true">
          <Image src="/learning-path/castle-lock.jpg" alt="" fill sizes="(max-width: 640px) 24vw, 20vw" style={{ objectFit: "cover", objectPosition: "center 42%" }} />
          <span className="learning-path-banner__goal-lock">
            <LockIcon />
          </span>
        </span>
      </Link>
    </section>
  );
}
