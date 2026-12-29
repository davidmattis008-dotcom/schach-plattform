"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { MiniChessboard } from "@/components/mini-chessboard";
import { openingRepertoire, type Opening, type OpeningVariant } from "@/lib/opening-repertoire";
import openingDatabaseData from "@/lib/opening-database.json";
import { subscribeToAccountProgressUpdates, writeProgressStorage } from "@/lib/account-progress";

const STORAGE_KEY = "schach-eroeffnungen-gelernt-v1";
type Mode = "learn" | "replay" | null;
type LearnerColor = "w" | "b";
const openingDatabase = openingDatabaseData as Opening[];
const allOpenings = [...openingRepertoire, ...openingDatabase];
const catalogVariants = allOpenings.flatMap((opening) => opening.variants.map((variant) => ({ opening, variant })));
const openingProgressKey = (variantId: string, color: LearnerColor) => `${variantId}:${color}`;

function positionAfter(moves: string[]) {
  const game = new Chess();
  for (const move of moves) game.move(move);
  return game.fen();
}

function OpeningVariantCard({
  opening,
  variant,
  onSelect,
}: {
  opening: Opening;
  variant: OpeningVariant;
  onSelect: () => void;
}) {
  const fen = useMemo(() => positionAfter(variant.moves), [variant.moves]);

  return (
    <button
      type="button"
      onClick={onSelect}
      className="rounded-xl border border-[#8c6841] bg-[#f6e8ca] p-3 text-left transition hover:border-[#5e3b1c] hover:bg-[#efddb8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e3b1c]"
    >
      <MiniChessboard fen={fen} label={`${opening.name}: ${variant.name}`} responsiveSize={false} />
      <span className="mt-2 block truncate text-sm font-semibold text-[#342315]">{variant.name}</span>
      <span className="mt-1 block truncate text-xs text-[#634a2e]">
        {opening.name}{variant.eco ? ` · ${variant.eco}` : ""}
      </span>
    </button>
  );
}

function describeMove(game: Chess, move: ReturnType<Chess["move"]>) {
  const side = move.color === "w" ? "Weiß" : "Schwarz";
  if (game.isCheckmate()) return `${side} spielt ${move.san} und setzt matt. Die Partie wäre beendet.`;
  if (game.isCheck()) return `${side} spielt ${move.san} und gibt Schach.`;
  if (move.flags.includes("k") || move.flags.includes("q")) return `${side} rochiert mit ${move.san} und bringt den König in Sicherheit.`;
  if (move.captured) return `${side} spielt ${move.san} und schlägt eine gegnerische Figur.`;
  return `${side} spielt ${move.san}.`;
}

function OpeningWorkspace({
  opening,
  variant,
  learnerColor,
  completed,
  onComplete,
}: {
  opening: Opening;
  variant: OpeningVariant;
  learnerColor: LearnerColor;
  completed: boolean;
  onComplete: () => void;
}) {
  const [mode, setMode] = useState<Mode>(null);
  const [fen, setFen] = useState(new Chess().fen());
  const [ply, setPly] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [message, setMessage] = useState("");
  const game = useMemo(() => new Chess(fen), [fen]);
  const canMove = mode === "replay" || (mode === "learn" && game.turn() === learnerColor);
  const targets = canMove && selected && ply < variant.moves.length
    ? game.moves({ square: selected, verbose: true }).map((move) => move.to)
    : [];

  function start(nextMode: Exclude<Mode, null>) {
    const position = new Chess();
    let nextPly = 0;
    if (nextMode === "learn" && learnerColor === "b") {
      position.move(variant.moves[0]);
      nextPly = 1;
    }
    setMode(nextMode);
    setFen(position.fen());
    setPly(nextPly);
    setSelected(null);
    setMessage(nextMode === "learn"
      ? learnerColor === "b"
        ? "Weiß beginnt. Du bist am Zug."
        : "Ziehe die Eröffnungszüge. Antworten folgen automatisch."
      : "Spiele beide Farben.");
  }

  function selectSquare(name: string) {
    if (!mode || !canMove || ply >= variant.moves.length || game.isGameOver()) return;
    const square = name as Square;
    const piece = game.get(square);
    if (!selected) {
      if (piece?.color === game.turn()) setSelected(square);
      return;
    }
    if (square === selected) {
      setSelected(null);
      return;
    }
    if (piece?.color === game.turn()) {
      setSelected(square);
      return;
    }
    if (!game.moves({ square: selected, verbose: true }).some((move) => move.to === square)) {
      setSelected(null);
      return;
    }

    const next = new Chess(fen);
    const move = next.move({ from: selected, to: square, promotion: "q" });
    const expected = variant.moves[ply];
    if (move.san !== expected) {
      setSelected(null);
      setMessage(mode === "learn"
        ? "Der Zug ist legal, passt aber nicht zu dieser Eröffnungsvariante. Versuche einen anderen Zug."
        : "Der Zug ist legal, gehört aber nicht zur eingeübten Zugfolge. Setze die Stellung zurück und versuche es erneut.");
      return;
    }

    let nextPly = ply + 1;
    let explanation = describeMove(next, move);
    if (mode === "learn" && nextPly < variant.moves.length) {
      const reply = next.move(variant.moves[nextPly]);
      explanation += ` Die Gegenseite antwortet mit ${reply.san}. ${describeMove(next, reply)}`;
      nextPly += 1;
    }

    setFen(next.fen());
    setPly(nextPly);
    setSelected(null);
    setMessage(explanation);
    if (nextPly >= variant.moves.length) {
      setMessage("Variante vollständig.");
      onComplete();
    }
  }

  const isFinished = ply >= variant.moves.length;
  const status = isFinished
    ? "Fertig"
    : !mode
      ? "Bereit zum Lernen"
      : `${game.turn() === "w" ? "Weiß" : "Schwarz"} ist am Zug${mode === "learn" && game.turn() !== learnerColor ? " (Gegner)" : ""}`;

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:p-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-amber-200">{opening.name} · {learnerColor === "w" ? "Weiß" : "Schwarz"} · {variant.eco ?? "Variante"}</p>
          <h2 className="mt-1 text-lg font-semibold text-white">{variant.name}</h2>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs ${completed ? "border-emerald-300/30 text-emerald-200" : "border-slate-700 text-slate-400"}`}>
          {completed ? "Gelernt" : "Offen"}
        </span>
      </header>
      <p className="mt-2 text-xs text-slate-400">{opening.idea}</p>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,34rem)_minmax(15rem,1fr)]">
        <div>
          <MiniChessboard
            fen={fen}
            label={`${opening.name}, ${variant.name}: ${status}`}
            onSquareClick={selectSquare}
            selected={selected}
            targets={targets}
            orientation={learnerColor === "w" ? "white" : "black"}
          />
          <p role="status" aria-live="polite" className="mt-2 rounded-lg border border-amber-300/20 bg-amber-300/5 px-3 py-1.5 text-center text-sm font-semibold text-amber-100">
            {status}
          </p>
          <p className="mt-1 text-center text-xs text-slate-500">
            {mode ? `${ply}/${variant.moves.length} Züge` : "Lernen oder durchspielen"}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => start("learn")} className="rounded-lg bg-amber-300 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200">
              {completed ? "Wiederholen" : "Lernen"}
            </button>
            <button type="button" onClick={() => start("replay")} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
              Durchspielen
            </button>
            {mode && <button type="button" onClick={() => start(mode)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-400 hover:bg-slate-800">Neustart</button>}
          </div>
          {message && <p role="status" aria-live="polite" className="mt-3 rounded-lg bg-slate-950/70 px-3 py-2 text-sm leading-6 text-slate-300">{message}</p>}
        </div>

        <div>
          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <h3 className="text-sm font-semibold text-white">Zugfolge</h3>
            <div className="mt-2 flex flex-wrap gap-1">
              {variant.moves.map((san, index) => (
                <span key={`${index}-${san}`} className={`rounded px-1.5 py-1 text-xs ${index < ply ? "bg-amber-300/10 text-amber-100" : "bg-slate-900 text-slate-500"}`}>
                  {index % 2 === 0 ? `${Math.floor(index / 2) + 1}. ` : ""}{san}
                </span>
              ))}
            </div>
          </section>
          {isFinished && <p className="mt-2 rounded-lg border border-emerald-300/20 bg-emerald-300/5 p-2 text-sm text-emerald-100">
            {completed ? "Gelernt" : "Variante gelernt"}
          </p>}
        </div>
      </div>
    </article>
  );
}

export function OpeningRepertoireCourse() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [openingId, setOpeningId] = useState(openingRepertoire[0].id);
  const [variantId, setVariantId] = useState(openingRepertoire[0].variants[0].id);
  const [learnerColor, setLearnerColor] = useState<LearnerColor>("w");
  const [visibleVariantCount, setVisibleVariantCount] = useState(48);
  const [completed, setCompleted] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"catalog" | "learn">("catalog");
  const query = submittedSearch.toLocaleLowerCase("de");
  const filteredVariants = useMemo(() => catalogVariants.filter(({ opening, variant }) => (
    !query || [
      opening.name,
      opening.side,
      opening.idea,
      variant.name,
      variant.description,
      variant.eco ?? "",
    ].some((text) => text.toLocaleLowerCase("de").includes(query))
  )), [query]);
  const visibleVariants = filteredVariants.slice(0, visibleVariantCount);
  const selectedOpening = allOpenings.find((opening) => opening.id === openingId) ?? openingRepertoire[0];
  const selectedVariant = selectedOpening.variants.find((variant) => variant.id === variantId) ?? selectedOpening.variants[0];
  const totalVariants = allOpenings.reduce((total, opening) => total + opening.variants.length, 0);
  const selectedDone = completed.includes(openingProgressKey(selectedVariant.id, learnerColor));

  useEffect(() => {
    let active = true;
    const loadProgress = () => {
      if (!active) return;
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        if (Array.isArray(saved)) {
          const legacyProgress = new Map(allOpenings.flatMap((opening) => opening.variants.map((variant) => [
            variant.id,
            openingProgressKey(variant.id, opening.side === "Schwarz" ? "b" : "w"),
          ])));
          const knownProgress = new Set(allOpenings.flatMap((opening) => opening.variants.flatMap((variant) => (
            [openingProgressKey(variant.id, "w"), openingProgressKey(variant.id, "b")]
          ))));
          setCompleted(Array.from(new Set(saved.flatMap((id): string[] => {
            if (typeof id !== "string") return [];
            if (knownProgress.has(id)) return [id];
            const migrated = legacyProgress.get(id);
            return migrated ? [migrated] : [];
          }))));
        }
      } catch (error) {
        console.error("Der Eröffnungsfortschritt konnte nicht gelesen werden:", error);
      }
      setReady(true);
    };
    queueMicrotask(loadProgress);
    const unsubscribe = subscribeToAccountProgressUpdates(loadProgress);
    return () => { active = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      writeProgressStorage(STORAGE_KEY, JSON.stringify(completed));
    } catch (error) {
      console.error("Der Eröffnungsfortschritt konnte nicht gespeichert werden:", error);
    }
  }, [completed, ready]);

  function openVariant(opening: Opening, variant: OpeningVariant) {
    setOpeningId(opening.id);
    setVariantId(variant.id);
    setLearnerColor(opening.side === "Schwarz" ? "b" : "w");
    setView("learn");
  }

  function selectVariant(opening: Opening, variant: OpeningVariant) {
    setOpeningId(opening.id);
    setVariantId(variant.id);
  }

  function markCompleted(id: string) {
    setCompleted((current) => current.includes(id) ? current : [...current, id]);
  }

  const completedCount = completed.length;

  return (
    <main className="min-h-screen bg-slate-950 px-3 py-4 text-slate-100 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/lernen" className="text-sm text-[#60482e] underline underline-offset-4 hover:text-[#321e0c]">← Lernpfad</Link>
        <header className="mt-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[#342315] sm:text-3xl">Eröffnungen</h1>
        </header>

        {view === "catalog" ? (
          <>
            <form
              aria-label="Eröffnungen durchsuchen"
              onSubmit={(event) => {
                event.preventDefault();
                setSubmittedSearch(search.trim());
                setVisibleVariantCount(48);
              }}
              className="mt-3 flex gap-2"
            >
              <label htmlFor="opening-search" className="sr-only">Eröffnungen und Varianten suchen</label>
              <input
                id="opening-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Eröffnung oder Variante suchen"
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
              />
              <button type="submit" className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200">Suchen</button>
            </form>
            <p className="mt-3 text-xs text-[#60482e]">Kuratierte Einstiege stehen zuerst, danach benannte ECO-Varianten. Eine verlässliche Rangliste nach Beliebtheit oder Spielstärke ist in den Daten nicht enthalten.</p>
            <section aria-label="Eröffnungsmagazin" className="mt-4">
              <h2 className="mb-3 text-lg font-semibold text-[#342315]">{submittedSearch ? `Suchergebnisse (${filteredVariants.length})` : "Eröffnungsmagazin"}</h2>
              {visibleVariants.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {visibleVariants.map(({ opening, variant }) => (
                    <OpeningVariantCard
                      key={variant.id}
                      opening={opening}
                      variant={variant}
                      onSelect={() => openVariant(opening, variant)}
                    />
                  ))}
                </div>
              ) : <p className="rounded-lg border border-[#8c6841] bg-[#f6e8ca] p-4 text-sm text-[#60482e]">Keine passende Eröffnung gefunden.</p>}
              {filteredVariants.length > visibleVariants.length && <button type="button" onClick={() => setVisibleVariantCount((count) => count + 48)} className="mt-4 w-full rounded-lg border border-[#8c6841] px-3 py-2 text-sm text-[#503419] hover:bg-[#efddb8]">Weitere Varianten anzeigen ({filteredVariants.length - visibleVariants.length})</button>}
            </section>
          </>
        ) : (
          <section aria-label="Ausgewählte Eröffnung lernen" className="mt-3">
            <button type="button" onClick={() => setView("catalog")} className="mb-3 text-sm text-[#503419] underline underline-offset-4 hover:text-[#321e0c]">← Zur Eröffnungsübersicht</button>
            {!ready ? <p role="status" className="text-sm text-slate-400">Dein Lernfortschritt wird geladen …</p> : (
              <>
                <div className="mb-2 flex flex-wrap items-end gap-2 rounded-lg border border-slate-800 bg-slate-900/50 p-2">
                  <label className="min-w-0 flex-1 text-xs text-slate-300">{selectedOpening.name}
                    <select value={selectedVariant.id} onChange={(event) => selectVariant(selectedOpening, selectedOpening.variants.find((variant) => variant.id === event.target.value) ?? selectedVariant)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white">
                      {selectedOpening.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.eco ? `${variant.eco} · ` : ""}{variant.name}</option>)}
                    </select>
                  </label>
                  <div className="flex gap-2">
                    {(["w", "b"] as const).map((color) => <button key={color} type="button" onClick={() => setLearnerColor(color)} aria-pressed={learnerColor === color} className={`rounded-lg border px-3 py-2 text-sm ${learnerColor === color ? "border-amber-300/50 bg-amber-300/10 text-amber-100" : "border-slate-700 text-slate-400"}`}>{color === "w" ? "Weiß" : "Schwarz"}</button>)}
                  </div>
                </div>
                <OpeningWorkspace
                  key={`${selectedVariant.id}:${learnerColor}`}
                  opening={selectedOpening}
                  variant={selectedVariant}
                  learnerColor={learnerColor}
                  completed={selectedDone}
                  onComplete={() => markCompleted(openingProgressKey(selectedVariant.id, learnerColor))}
                />
              </>
            )}
          </section>
        )}

        <section aria-label="Eröffnungsfortschritt" className="mt-3 rounded-lg border border-[#8c6841] bg-[#f6e8ca] p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#60482e]"><strong className="text-[#342315]">{completedCount}/{totalVariants * 2}</strong> gelernt</p>
            <span className="text-sm font-semibold tabular-nums text-[#503419]">{ready ? Math.round(completedCount / (totalVariants * 2) * 100) : 0}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-800" role="progressbar" aria-label="Eröffnungsvarianten und Farben gelernt" aria-valuemin={0} aria-valuemax={totalVariants * 2} aria-valuenow={completedCount}>
            <div className="h-full bg-amber-300 transition-[width]" style={{ width: `${completedCount / (totalVariants * 2) * 100}%` }} />
          </div>
        </section>

      </div>
    </main>
  );
}
