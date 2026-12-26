"use client";

import { useEffect, useRef, useState } from "react";
import { getFriendInvitePath } from "@/lib/friend-invite-url";

type BarcodeResult = { rawValue: string };
type BarcodeDetectorInstance = { detect: (source: HTMLVideoElement) => Promise<BarcodeResult[]> };
type BarcodeDetectorConstructor = new (options: { formats: string[] }) => BarcodeDetectorInstance;
type BarcodeWindow = Window & { BarcodeDetector?: BarcodeDetectorConstructor };

type ScannerState = "starting" | "scanning" | "unsupported" | "permission-denied" | "no-camera" | "camera-error" | "invalid-invite";

const scannerMessages: Record<Exclude<ScannerState, "starting" | "scanning">, string> = {
  unsupported: "Dieser Browser unterstützt das lokale QR-Scannen nicht. Öffne den Link mit einem QR-Scanner auf deinem Gerät.",
  "permission-denied": "Der Kamerazugriff wurde verweigert. Erlaube den Zugriff in den Browser-Einstellungen und versuche es erneut.",
  "no-camera": "Es wurde keine Kamera gefunden.",
  "camera-error": "Die Kamera konnte nicht gestartet werden. Prüfe die Berechtigung und versuche es erneut.",
  "invalid-invite": "Der QR-Code enthält keinen gültigen CHESSCAGE-Registrierungslink.",
};

export function FriendQrScanner({
  origin,
  onValidInvite,
  onClose,
}: {
  origin: string;
  onValidInvite: (path: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScannerState>("starting");

  useEffect(() => {
    let active = true;
    let stream: MediaStream | null = null;
    let timeoutId: number | undefined;

    async function scan() {
      const barcodeDetector = (window as BarcodeWindow).BarcodeDetector;
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !barcodeDetector) {
        setState("unsupported");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment" } });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const video = videoRef.current;
        if (!video) throw new Error("Kameravorschau ist nicht verfügbar.");
        video.srcObject = stream;
        await video.play();
        if (!active) return;

        const detector = new barcodeDetector({ formats: ["qr_code"] });
        setState("scanning");

        async function detectNextFrame() {
          if (!active || !videoRef.current) return;
          try {
            const [barcode] = await detector.detect(videoRef.current);
            if (barcode) {
              const path = getFriendInvitePath(barcode.rawValue, origin);
              if (path) {
                onValidInvite(path);
                return;
              }
              setState("invalid-invite");
            }
          } catch (error) {
            console.error("QR-Code konnte nicht erkannt werden:", error);
            setState("camera-error");
            return;
          }
          timeoutId = window.setTimeout(() => void detectNextFrame(), 250);
        }

        void detectNextFrame();
      } catch (error) {
        if (!active) return;
        const name = error instanceof DOMException ? error.name : "";
        setState(name === "NotAllowedError" || name === "SecurityError"
          ? "permission-denied"
          : name === "NotFoundError" || name === "DevicesNotFoundError"
            ? "no-camera"
            : "camera-error");
      }
    }

    void scan();
    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onValidInvite, origin]);

  return (
    <section className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 sm:p-5" aria-labelledby="qr-scanner-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="qr-scanner-heading" className="font-semibold text-white">QR-Code scannen</h2>
        <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-neutral-300 hover:bg-white/[0.06]">Schließen</button>
      </div>
      <video ref={videoRef} className="mt-4 aspect-video w-full rounded-xl bg-black object-cover" muted playsInline aria-label="Kamerabild zum Scannen eines QR-Codes" />
      {state === "starting" || state === "scanning"
        ? <p role="status" className="mt-3 text-sm text-neutral-400">{state === "starting" ? "Kamera wird gestartet …" : "Richte die Kamera auf einen CHESSCAGE-Einladungs-QR-Code."}</p>
        : <p role="alert" className="mt-3 text-sm text-amber-100/80">{scannerMessages[state]}</p>}
    </section>
  );
}
