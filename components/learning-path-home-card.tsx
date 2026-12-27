"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type IslandId = "middle" | "castle";

export function LearningPathHomeCard() {
  const [selectedIsland, setSelectedIsland] = useState<IslandId | null>(null);
  const [castleShakeVersion, setCastleShakeVersion] = useState(0);

  function toggleIsland(island: IslandId) {
    setCastleShakeVersion(0);
    setSelectedIsland((current) => current === island ? null : island);
  }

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
            key={`${selectedIsland}-${castleShakeVersion}`}
            className={`learning-path-banner__zoom learning-path-banner__zoom--${selectedIsland}${castleShakeVersion ? " is-shaking" : ""}`}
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

        <span aria-hidden="true" className="learning-path-banner__castle-status">
          Geschlossen
        </span>

        <button
          type="button"
          aria-label="Mittelspiel-Insel vergrößern"
          aria-pressed={selectedIsland === "middle"}
          onClick={() => toggleIsland("middle")}
          className="learning-path-banner__island learning-path-banner__island--middle"
        />
        <button
          type="button"
          aria-label="Geschlossene Schloss-Insel vergrößern"
          aria-pressed={selectedIsland === "castle"}
          onClick={() => toggleIsland("castle")}
          className="learning-path-banner__island learning-path-banner__island--castle"
        />

        {selectedIsland === "middle" && (
          <Link href="/lernen/inselwelt" className="learning-path-banner__learn learning-path-banner__learn--middle">
            Lernen
          </Link>
        )}
        {selectedIsland === "castle" && (
          <button
            type="button"
            aria-label="Lernen auf der Schloss-Insel, gesperrt"
            onClick={() => setCastleShakeVersion((version) => version + 1)}
            className="learning-path-banner__learn learning-path-banner__learn--castle"
          >
            Lernen
          </button>
        )}
      </div>
    </section>
  );
}
