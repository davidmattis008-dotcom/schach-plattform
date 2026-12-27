"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";

const desktopIslands = [
  { x: 48, y: 92, width: 23, height: 15 },
  { x: 59, y: 84, width: 12, height: 8 },
  { x: 40, y: 70, width: 12, height: 8 },
  { x: 57, y: 63, width: 12, height: 8 },
  { x: 42, y: 55, width: 12, height: 8 },
  { x: 58, y: 46, width: 12, height: 8 },
  { x: 41, y: 38, width: 12, height: 8 },
  { x: 57, y: 29, width: 12, height: 8 },
  { x: 50, y: 16, width: 24, height: 18 },
];

const mobileIslands = [
  { x: 40, y: 91, width: 56, height: 15 },
  { x: 71, y: 71, width: 20, height: 8 },
  { x: 31, y: 64, width: 20, height: 8 },
  { x: 71, y: 53, width: 20, height: 8 },
  { x: 31, y: 46, width: 20, height: 8 },
  { x: 71, y: 38, width: 20, height: 8 },
  { x: 31, y: 28, width: 20, height: 8 },
  { x: 71, y: 23, width: 20, height: 8 },
  { x: 50, y: 10, width: 38, height: 16 },
];

export function LearningPathWorld() {
  const [selectedIsland, setSelectedIsland] = useState<number | null>(null);
  const [castleSlideVersion, setCastleSlideVersion] = useState(0);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedIsland(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const zoomStyle =
    selectedIsland === null
      ? undefined
      : ({
          "--desktop-zoom-shift-x": `calc(50% - ${desktopIslands[selectedIsland].x * 1.7}%)`,
          "--desktop-zoom-shift-y": `calc(50% - ${desktopIslands[selectedIsland].y * 1.7}%)`,
          "--mobile-zoom-shift-x": `calc(50% - ${mobileIslands[selectedIsland].x * 1.45}%)`,
          "--mobile-zoom-shift-y": `calc(50% - ${mobileIslands[selectedIsland].y * 1.45}%)`,
        } as CSSProperties);
  const isCastleSelected = selectedIsland === desktopIslands.length - 1;

  return (
    <main className="learning-world-screen">
      <div className="learning-world-screen__stage">
        {selectedIsland !== null && (
          <button
            type="button"
            className="learning-world-screen__shade"
            aria-label="Zoom schließen"
            onClick={() => setSelectedIsland(null)}
          />
        )}

        <div
          key={isCastleSelected ? castleSlideVersion : "map"}
          className={`learning-world-screen__map${selectedIsland === null ? "" : " is-zoomed"}${isCastleSelected && castleSlideVersion ? " is-castle-sliding" : ""}`}
          style={zoomStyle}
        >
          <picture className="learning-world-screen__picture">
            <source
              media="(max-width: 700px)"
              srcSet="/learning-path/learning-world-mobile.jpg"
            />
            <Image
              src="/learning-path/learning-world-desktop.jpg"
              alt="Inselkarte mit einem Schloss und mehreren Lerninseln"
              fill
              priority
              sizes="100vw"
              draggable={false}
            />
          </picture>

          <div className="learning-world-screen__hotspots">
            {desktopIslands.slice(1).map((island, offset) => {
              const index = offset + 1;
              const mobile = mobileIslands[index];
              return (
                <button
                  key={index}
                  type="button"
                  className="learning-world-screen__hotspot"
                  aria-label={
                    index === desktopIslands.length - 1
                      ? "Geschlossene Schlossinsel vergrößern"
                      : "Kleine Lerninsel vergrößern"
                  }
                  aria-pressed={selectedIsland === index}
                  style={
                    {
                      "--desktop-x": `${island.x}%`,
                      "--desktop-y": `${island.y}%`,
                      "--desktop-width": `${island.width}%`,
                      "--desktop-height": `${island.height}%`,
                      "--mobile-x": `${mobile.x}%`,
                      "--mobile-y": `${mobile.y}%`,
                      "--mobile-width": `${mobile.width}%`,
                      "--mobile-height": `${mobile.height}%`,
                    } as CSSProperties
                  }
                  onClick={() => {
                    setCastleSlideVersion(0);
                    setSelectedIsland((current) => current === index ? null : index);
                  }}
                />
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="learning-world-screen__castle-lock"
          >
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="12" cy="15" r="1.5" fill="#334155" />
              <path d="M12 16v2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <div className="learning-world-screen__closed">Geschlossen</div>
          <span className="learning-world-screen__rules-number">1</span>
          <span className="learning-world-screen__rules">Regeln</span>
        </div>

        {selectedIsland !== null && (
          <button
            type="button"
            className="learning-world-screen__enter"
            aria-label={
              isCastleSelected
                ? "Betreten der geschlossenen Schlossinsel"
                : "Betreten (noch nicht verfügbar)"
            }
            onClick={
              isCastleSelected
                ? () => setCastleSlideVersion((version) => version + 1)
                : undefined
            }
          >
            Betreten
          </button>
        )}
      </div>
    </main>
  );
}
