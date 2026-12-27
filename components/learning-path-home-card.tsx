import Image from "next/image";
import Link from "next/link";

export function LearningPathHomeCard() {
  return (
    <Link
      href="/lernen/inselwelt"
      aria-label="Dein Lernpfad öffnen: Regeln, Mittelspiel und das verschlossene Ziel"
      className="learning-path-banner relative mb-7 block overflow-hidden rounded-2xl border border-sky-100/35 shadow-[0_18px_50px_rgba(0,0,0,.3)]"
    >
      <span className="learning-path-banner__sea" aria-hidden="true" />
      <svg aria-hidden="true" viewBox="0 0 1000 260" preserveAspectRatio="none" className="learning-path-banner__route">
        <path d="M270 190 C360 180 405 134 520 145 C640 156 735 93 847 76" />
      </svg>

      <span className="learning-path-banner__heading">
        <span>DEIN LERNPFAD</span>
        <span className="learning-path-banner__open">Große Karte öffnen <span aria-hidden="true">→</span></span>
      </span>

      <span className="learning-path-banner__island learning-path-banner__island--rules" aria-hidden="true">
        <Image src="/learning-path/island-large.jpg" alt="" fill sizes="(max-width: 640px) 36vw, 28vw" style={{ objectFit: "cover", objectPosition: "center 55%" }} />
        <span className="learning-path-banner__label">Regeln</span>
      </span>
      <span className="learning-path-banner__island learning-path-banner__island--middle" aria-hidden="true">
        <Image src="/learning-path/island-step-left.jpg" alt="" fill sizes="(max-width: 640px) 25vw, 20vw" style={{ objectFit: "cover", objectPosition: "center 55%" }} />
        <span className="learning-path-banner__label">Mittelspiel</span>
      </span>
      <span className="learning-path-banner__island learning-path-banner__island--goal" aria-hidden="true">
        <Image src="/learning-path/castle-lock.jpg" alt="" fill sizes="(max-width: 640px) 22vw, 18vw" style={{ objectFit: "cover", objectPosition: "center 42%" }} />
        <span className="learning-path-banner__goal-lock">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="12" cy="15" r="1.5" fill="#334155" />
            <path d="M12 16v2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
