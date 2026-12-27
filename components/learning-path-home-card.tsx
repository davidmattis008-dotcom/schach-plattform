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
        <Image
          src="/learning-path/home-banner.jpg"
          alt=""
          fill
          preload
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="learning-path-banner__desktop-image"
        />
        <span className="learning-path-banner__mobile-scene" aria-hidden="true">
          <svg viewBox="0 0 1000 260" preserveAspectRatio="none" className="learning-path-banner__mobile-route">
            <path d="M310 130 C320 105 340 105 350 130" />
            <path d="M650 130 C670 105 680 105 690 130" />
          </svg>
          <span className="learning-path-banner__mobile-island learning-path-banner__mobile-island--rules">
            <Image src="/learning-path/home-banner.jpg" alt="" fill sizes="30vw" style={{ objectFit: "cover", objectPosition: "0% 50%" }} />
          </span>
          <span className="learning-path-banner__mobile-island learning-path-banner__mobile-island--middle">
            <Image src="/learning-path/home-banner.jpg" alt="" fill sizes="30vw" style={{ objectFit: "cover", objectPosition: "50% 50%" }} />
          </span>
          <span className="learning-path-banner__mobile-island learning-path-banner__mobile-island--goal">
            <Image src="/learning-path/home-banner.jpg" alt="" fill sizes="30vw" style={{ objectFit: "cover", objectPosition: "100% 50%" }} />
          </span>
        </span>
      </Link>
    </section>
  );
}
