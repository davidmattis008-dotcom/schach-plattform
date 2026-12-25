"use client";

import { useEffect, useState } from "react";

export function OfflineStatus() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const updateStatus = () => setOffline(!navigator.onLine);
    updateStatus();
    window.addEventListener("offline", updateStatus);
    window.addEventListener("online", updateStatus);
    return () => {
      window.removeEventListener("offline", updateStatus);
      window.removeEventListener("online", updateStatus);
    };
  }, []);

  if (!offline) return null;

  return (
    <div role="status" aria-live="polite" className="sticky top-14 z-40 mx-3 mt-2 rounded-xl border border-amber-200/30 bg-neutral-950 px-4 py-3 text-sm text-neutral-200 shadow-lg md:top-2">
      <p className="font-semibold text-amber-100">Offline erkannt</p>
      <p className="mt-1 text-xs leading-relaxed text-neutral-300">
        Gespeicherte Trainingsseiten, Taktik, lokale Analyse und Bot-Partien können weiterlaufen. Konto-, Vereins-, Chat- und Live-Partie-Funktionen benötigen Internet.{" "}
        <a href="/offline.html" className="font-semibold text-white underline underline-offset-2">
          Offline-Modus
        </a>
      </p>
    </div>
  );
}
