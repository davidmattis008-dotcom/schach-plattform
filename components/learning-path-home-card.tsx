import Image from "next/image";
import Link from "next/link";

export function LearningPathHomeCard() {
  return (
    <section aria-labelledby="learning-path-heading" className="dashboard-enter" style={{ animationDelay: "70ms" }}>
      <h2 id="learning-path-heading" className="mb-2 text-xl font-bold tracking-tight text-white sm:mb-3 sm:text-2xl">Dein Lernpfad</h2>
      <Link
        href="/lernen/inselwelt"
        aria-label="Lernpfad-Karte mit den Inseln Regeln, Mittelspiel und Endspiel öffnen"
        className="learning-path-banner relative mb-5 block sm:mb-7"
      >
        <picture className="learning-path-banner__picture">
          <source media="(max-width: 639px)" srcSet="/learning-path/home-banner-mobile.jpg" />
          <Image
            src="/learning-path/home-banner-desktop.png"
            alt=""
            fill
            fetchPriority="high"
            quality={100}
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="learning-path-banner__image"
          />
        </picture>
        <svg
          aria-hidden="true"
          className="learning-path-banner__motion"
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
        >
          <g className="learning-path-banner__cloud learning-path-banner__cloud--one">
            <path d="M244 61c0-9 8-16 18-16 3-10 12-16 22-13 8 2 12 8 14 15 12-7 27 1 27 14 0 10-8 16-20 16h-42c-11 0-19-6-19-16Z" />
          </g>
          <g className="learning-path-banner__cloud learning-path-banner__cloud--two">
            <path d="M700 42c0-8 7-14 16-14 3-8 10-13 19-11 7 1 11 7 13 13 10-6 22 1 22 12 0 8-7 13-16 13h-37c-10 0-17-5-17-13Z" />
          </g>
          <g className="learning-path-banner__waves">
            <path d="M-30 292c78-12 121 13 198 0s123-11 197 1 127 12 205-1 135-12 216 0 147 12 244-1" />
            <path d="M-40 337c88-13 130 11 218 0s129-12 211 1 130 11 211-1 139-13 227 0 147 10 227-1" />
          </g>
          <g className="learning-path-banner__tree-layer learning-path-banner__tree-layer--desktop">
            <svg x="106" y="190" width="72" height="50" className="learning-path-banner__tree-sway learning-path-banner__tree-sway--left" viewBox="0 0 80 56">
              <path d="M40 53C34 39 21 29 5 27c13 7 24 15 35 24-8-16-9-31-3-47 4 16 6 31 5 47 7-17 20-27 35-30-10 10-21 19-36 29 15-8 28-9 39-4-14 5-27 7-40 7Z" />
            </svg>
            <svg x="390" y="106" width="72" height="50" className="learning-path-banner__tree-sway learning-path-banner__tree-sway--middle" viewBox="0 0 80 56">
              <path d="M40 53C34 39 21 29 5 27c13 7 24 15 35 24-8-16-9-31-3-47 4 16 6 31 5 47 7-17 20-27 35-30-10 10-21 19-36 29 15-8 28-9 39-4-14 5-27 7-40 7Z" />
            </svg>
            <svg x="543" y="153" width="54" height="38" className="learning-path-banner__tree-sway learning-path-banner__tree-sway--small" viewBox="0 0 80 56">
              <path d="M40 53C34 39 21 29 5 27c13 7 24 15 35 24-8-16-9-31-3-47 4 16 6 31 5 47 7-17 20-27 35-30-10 10-21 19-36 29 15-8 28-9 39-4-14 5-27 7-40 7Z" />
            </svg>
          </g>
          <g className="learning-path-banner__tree-layer learning-path-banner__tree-layer--mobile">
            <svg x="35" y="151" width="72" height="50" className="learning-path-banner__tree-sway learning-path-banner__tree-sway--left" viewBox="0 0 80 56">
              <path d="M40 53C34 39 21 29 5 27c13 7 24 15 35 24-8-16-9-31-3-47 4 16 6 31 5 47 7-17 20-27 35-30-10 10-21 19-36 29 15-8 28-9 39-4-14 5-27 7-40 7Z" />
            </svg>
            <svg x="319" y="73" width="72" height="50" className="learning-path-banner__tree-sway learning-path-banner__tree-sway--middle" viewBox="0 0 80 56">
              <path d="M40 53C34 39 21 29 5 27c13 7 24 15 35 24-8-16-9-31-3-47 4 16 6 31 5 47 7-17 20-27 35-30-10 10-21 19-36 29 15-8 28-9 39-4-14 5-27 7-40 7Z" />
            </svg>
            <svg x="536" y="111" width="54" height="38" className="learning-path-banner__tree-sway learning-path-banner__tree-sway--small" viewBox="0 0 80 56">
              <path d="M40 53C34 39 21 29 5 27c13 7 24 15 35 24-8-16-9-31-3-47 4 16 6 31 5 47 7-17 20-27 35-30-10 10-21 19-36 29 15-8 28-9 39-4-14 5-27 7-40 7Z" />
            </svg>
          </g>
          <g className="learning-path-banner__shore learning-path-banner__shore--desktop">
            <g><ellipse cx="142" cy="275" rx="43" ry="10" /><ellipse cx="142" cy="275" rx="43" ry="10" className="learning-path-banner__shore-ring--delayed" /></g>
            <g><ellipse cx="418" cy="252" rx="57" ry="12" /><ellipse cx="418" cy="252" rx="57" ry="12" className="learning-path-banner__shore-ring--delayed" /></g>
            <g><ellipse cx="820" cy="252" rx="69" ry="13" /><ellipse cx="820" cy="252" rx="69" ry="13" className="learning-path-banner__shore-ring--delayed" /></g>
          </g>
          <g className="learning-path-banner__shore learning-path-banner__shore--mobile">
            <g><ellipse cx="66" cy="236" rx="40" ry="10" /><ellipse cx="66" cy="236" rx="40" ry="10" className="learning-path-banner__shore-ring--delayed" /></g>
            <g><ellipse cx="410" cy="236" rx="57" ry="12" /><ellipse cx="410" cy="236" rx="57" ry="12" className="learning-path-banner__shore-ring--delayed" /></g>
            <g><ellipse cx="868" cy="236" rx="68" ry="13" /><ellipse cx="868" cy="236" rx="68" ry="13" className="learning-path-banner__shore-ring--delayed" /></g>
          </g>
        </svg>
      </Link>
    </section>
  );
}
