"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type IslandId = "middle" | "castle";

export function LearningPathHomeCard() {
  const [selectedIsland, setSelectedIsland] = useState<IslandId | null>(null);
  const [castleSlideVersion, setCastleSlideVersion] = useState(0);

  function toggleIsland(island: IslandId) {
    setCastleSlideVersion(0);
    setSelectedIsland((current) => current === island ? null : island);
  }

  useEffect(() => {
    if (!selectedIsland) return;

    function dismissIsland(event: PointerEvent) {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-learning-path-control]")) return;
      setSelectedIsland(null);
    }

    document.addEventListener("pointerdown", dismissIsland);
    return () => document.removeEventListener("pointerdown", dismissIsland);
  }, [selectedIsland]);

  return (
    <section aria-labelledby="learning-path-heading">
      <h2 id="learning-path-heading" className="mb-2 text-xl font-bold tracking-tight text-white sm:mb-3 sm:text-2xl">Dein Lernpfad</h2>
      <div
        role="group"
        aria-label="Lernpfad-Karte mit Mittelspiel-Insel und Schloss-Insel"
        className="learning-path-banner relative mb-5 sm:mb-7"
        onKeyDown={(event) => {
          if (event.key === "Escape") setSelectedIsland(null);
        }}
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

        {selectedIsland && (
          <picture
            key={`${selectedIsland}-${castleSlideVersion}`}
            className={`learning-path-banner__zoom learning-path-banner__zoom--${selectedIsland}${castleSlideVersion ? " is-sliding" : ""}`}
          >
            <source media="(max-width: 639px)" srcSet="/learning-path/home-banner-mobile.jpg" />
            <Image
              src="/learning-path/home-banner-desktop.png"
              alt=""
              fill
              quality={100}
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="learning-path-banner__zoom-image"
            />
          </picture>
        )}

        <span aria-hidden="true" className="learning-path-banner__island-badge learning-path-banner__island-badge--middle">
          1
        </span>
        <span aria-hidden="true" className="learning-path-banner__island-label learning-path-banner__island-label--middle">
          Mittelspiel
        </span>
        <span aria-hidden="true" className="learning-path-banner__island-badge learning-path-banner__island-badge--castle">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="12" cy="15" r="1.5" fill="#334155" />
            <path d="M12 16v2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        <span
          aria-hidden="true"
          className={`learning-path-banner__island-label learning-path-banner__island-label--castle${selectedIsland === "castle" ? " is-zoomed" : ""}`}
        >
          Geschlossen
        </span>

        <button
          type="button"
          data-learning-path-control
          aria-label="Mittelspiel-Insel vergrößern"
          aria-pressed={selectedIsland === "middle"}
          onClick={() => toggleIsland("middle")}
          className="learning-path-banner__island learning-path-banner__island--middle"
        />
        <button
          type="button"
          data-learning-path-control
          aria-label="Geschlossene Schloss-Insel vergrößern"
          aria-pressed={selectedIsland === "castle"}
          onClick={() => toggleIsland("castle")}
          className="learning-path-banner__island learning-path-banner__island--castle"
        />

        {selectedIsland === "middle" && (
          <Link href="/lernen/inselwelt" data-learning-path-control className="learning-path-banner__learn learning-path-banner__learn--middle">
            Lernen
          </Link>
        )}
        {selectedIsland === "castle" && (
          <button
            type="button"
            data-learning-path-control
            aria-label="Lernen auf der Schloss-Insel, gesperrt"
            onClick={() => setCastleSlideVersion((version) => version + 1)}
            className="learning-path-banner__learn learning-path-banner__learn--castle"
          >
            Lernen
          </button>
        )}
      </div>
    </section>
  );
}
