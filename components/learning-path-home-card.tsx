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
      </Link>
    </section>
  );
}
