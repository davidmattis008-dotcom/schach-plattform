"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";

const desktopIslands = [
  { x: 48, y: 92, width: 23, height: 15 },
  { x: 59, y: 84, width: 15, height: 10 },
  { x: 40, y: 70, width: 15, height: 10 },
  { x: 57, y: 63, width: 15, height: 10 },
  { x: 42, y: 55, width: 15, height: 10 },
  { x: 58, y: 46, width: 15, height: 10 },
  { x: 41, y: 38, width: 15, height: 10 },
  { x: 57, y: 29, width: 15, height: 10 },
  { x: 50, y: 16, width: 18, height: 18 },
];

const mobileIslands = [
  { x: 40, y: 91, width: 56, height: 15 },
  { x: 71, y: 71, width: 27, height: 9 },
  { x: 31, y: 64, width: 27, height: 9 },
  { x: 71, y: 53, width: 27, height: 9 },
  { x: 31, y: 46, width: 27, height: 9 },
  { x: 71, y: 38, width: 27, height: 9 },
  { x: 31, y: 28, width: 27, height: 9 },
  { x: 71, y: 23, width: 27, height: 9 },
  { x: 50, y: 10, width: 29, height: 15 },
];

export function LearningPathWorld() {
  const [selectedIsland, setSelectedIsland] = useState<number | null>(null);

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
          className={`learning-world-screen__map${selectedIsland === null ? "" : " is-zoomed"}`}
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
            {desktopIslands.map((island, index) => {
              const mobile = mobileIslands[index];
              return (
                <button
                  key={index}
                  type="button"
                  className="learning-world-screen__hotspot"
                  aria-label={`Insel ${index + 1} vergrößern`}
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
                  onClick={() =>
                    setSelectedIsland((current) =>
                      current === index ? null : index,
                    )
                  }
                />
              );
            })}
          </div>

          <div className="learning-world-screen__castle-lock" aria-hidden="true">
            🔒
          </div>
          <div className="learning-world-screen__closed">Geschlossen</div>
          <div className="learning-world-screen__rules">Regeln</div>
          <div className="learning-world-screen__enter">Betreten</div>
        </div>
      </div>
    </main>
  );
}
