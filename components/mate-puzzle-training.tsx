"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Chess, type Color, type Square } from "chess.js";
import { MiniChessboard } from "@/components/mini-chessboard";
import {
  filterMatePuzzles,
  getAvailableMateMotifs,
  pickMatePuzzleBatch,
  type MatePuzzleDifficulty,
  type MatePuzzleFilters,
  type MatePuzzleLength,
  type MatePuzzlePhase,
} from "@/lib/mate-puzzle-filters";
import { tacticsPuzzles, type TacticsPuzzle } from "@/lib/tactics";

type Screen = "setup" | "play" | "summary";
type Result = "solved" | "missed" | null;

const phaseOptions: { value: MatePuzzlePhase; label: string }[] = [
  { value: "opening", label: "Eröffnung" },
  { value: "middlegame", label: "Mittelspiel" },
  { value: "endgame", label: "Endspiel" },
];
const lengthOptions: { value: MatePuzzleLength; label: string }[] = [
  { value: "1", label: "Matt in 1" },
  { value: "2", label: "Matt in 2" },
  { value: "3", label: "Matt in 3" },
  { value: "4", label: "Matt in 4" },
  { value: "5+", label: "Matt in 5 oder mehr" },
];
const difficultyOptions: { value: MatePuzzleDifficulty; label: string }[] = [
  { value: "beginner", label: "Anfänger" },
  { value: "easy", label: "Leicht" },
  { value: "medium", label: "Mittel" },
  { value: "hard", label: "Schwer" },
  { value: "expert", label: "Experte" },
];

function playUci(game: Chess, uci: string) {
  const match = uci.match(/^([a-h][1-8])([a-h][1-8])([qrbn])?$/);
  if (!match) throw new Error(`Ungültiger Mattaufgabenzug: ${uci}`);
  return game.move({
    from: match[1] as Square,
    to: match[2] as Square,
    ...(match[3] ? { promotion: match[3] as "q" | "r" | "b" | "n" } : {}),
  });
}

function positionFor(puzzle: TacticsPuzzle) {
  const game = new Chess(puzzle.fen);
  if (puzzle.setupMove) playUci(game, puzzle.setupMove);
  return game;
}

function filterButtonClass(active: boolean) {
  return `rounded-xl border px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
    active
      ? "border-amber-300/60 bg-amber-300/10 text-amber-100"
      : "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
  }`;
}

export function MatePuzzleTraining() {
  const [screen, setScreen] = useState<Screen>("setup");
  const [phase, setPhase] = useState<MatePuzzlePhase | null>(null);
  const [length, setLength] = useState<MatePuzzleLength | null>(null);
  const [selectedMotifs, setSelectedMotifs] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<MatePuzzleDifficulty | null>(null);
  const [rating, setRating] = useState(1500);
  const [taskCount, setTaskCount] = useState(10);
  const [allMatePuzzles, setAllMatePuzzles] = useState(false);
  const [batch, setBatch] = useState<TacticsPuzzle[]>([]);
  const [taskIndex, setTaskIndex] = useState(0);
  const [fen, setFen] = useState("");
  const [solutionIndex, setSolutionIndex] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [solvedCount, setSolvedCount] = useState(0);
  const [message, setMessage] = useState("");

  const motifOptions = useMemo(() => getAvailableMateMotifs(tacticsPuzzles), []);
  const availablePuzzles = useMemo(() => filterMatePuzzles(tacticsPuzzles, {
    phase,
    length,
    motifs: selectedMotifs,
    difficulty,
    rating,
    allMatePuzzles,
  } satisfies MatePuzzleFilters), [phase, length, selectedMotifs, difficulty, rating, allMatePuzzles]);
  const currentPuzzle = batch[taskIndex];
  const game = useMemo(() => fen ? new Chess(fen) : null, [fen]);
  const playerColor = currentPuzzle ? positionFor(currentPuzzle).turn() as Color : "w";
  const canMove = screen === "play" && result === null && game !== null && game.turn() === playerColor;
  const targets = canMove && selected && game
    ? game.moves({ square: selected, verbose: true }).map((move) => move.to)
    : [];

  function startTraining() {
    const selectedBatch = pickMatePuzzleBatch(availablePuzzles, taskCount);
    if (selectedBatch.length === 0) return;
    setBatch(selectedBatch);
    setTaskIndex(0);
    setSolvedCount(0);
    setResult(null);
    setMessage("");
    setSelected(null);
    setFen(positionFor(selectedBatch[0]).fen());
    setSolutionIndex(0);
    setScreen("play");
  }

  function selectSquare(name: string) {
    if (!game || !canMove || !currentPuzzle) return;
    const square = name as Square;
    const piece = game.get(square);
    if (!selected) {
      if (piece?.color === playerColor) setSelected(square);
      return;
    }
    if (square === selected) {
      setSelected(null);
      return;
    }
    if (piece?.color === playerColor) {
      setSelected(square);
      return;
    }
    if (!targets.includes(square)) {
      setSelected(null);
      return;
    }

    const next = new Chess(fen);
    const move = next.move({ from: selected, to: square, promotion: "q" });
    const expectedGame = new Chess(fen);
    const expected = playUci(expectedGame, currentPuzzle.moves[solutionIndex]);
    if (move.from + move.to + (move.promotion ?? "") !== currentPuzzle.moves[solutionIndex]) {
      setResult("missed");
      setMessage(`Nicht ganz. Gesucht war ${expected.san}.`);
      setSelected(null);
      return;
    }

    const opponentReply = currentPuzzle.moves[solutionIndex + 1];
    if (!opponentReply) {
      setFen(next.fen());
      setSolvedCount((count) => count + 1);
      setResult("solved");
      setMessage("Matt gefunden!");
    } else {
      playUci(next, opponentReply);
      setFen(next.fen());
      setSolutionIndex(solutionIndex + 2);
      setMessage("");
    }
    setSelected(null);
  }

  function nextPuzzle() {
    const nextIndex = taskIndex + 1;
    if (nextIndex >= batch.length) {
      setScreen("summary");
      return;
    }
    setTaskIndex(nextIndex);
    setResult(null);
    setMessage("");
    setSelected(null);
    setSolutionIndex(0);
    setFen(positionFor(batch[nextIndex]).fen());
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-5 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/taktik" className="text-sm text-slate-400 underline underline-offset-4 hover:text-white">← Taktikaufgaben</Link>
        <header className="mt-4">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Mattsetzen trainieren</h1>
          <p className="mt-2 text-sm text-slate-300">Stelle deine Aufgaben zusammen und suche in jeder Stellung den Mattweg.</p>
        </header>

        {screen === "setup" && (
          <section aria-label="Mattaufgaben einstellen" className="mt-5 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6">
            <fieldset disabled={allMatePuzzles} className="space-y-5 disabled:opacity-50">
              <legend className="text-base font-semibold text-white">1. Spielphase auswählen</legend>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {phaseOptions.map((option) => (
                  <button key={option.value} type="button" aria-pressed={phase === option.value} onClick={() => setPhase(option.value)} className={filterButtonClass(phase === option.value)}>{option.label}</button>
                ))}
              </div>

              <fieldset className="space-y-3">
                <legend className="text-base font-semibold text-white">2. Mattlänge</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {lengthOptions.map((option) => (
                    <button key={option.value} type="button" aria-pressed={length === option.value} onClick={() => setLength(option.value)} className={filterButtonClass(length === option.value)}>{option.label}</button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-base font-semibold text-white">3. Mattmotiv · Mehrfachauswahl</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    aria-pressed={selectedMotifs.length === 0}
                    onClick={() => setSelectedMotifs([])}
                    className={filterButtonClass(selectedMotifs.length === 0)}
                  >
                    Alle Mattmotive
                  </button>
                  {motifOptions.map((motif) => {
                    const active = selectedMotifs.includes(motif.tag);
                    return (
                      <button
                        key={motif.tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedMotifs((current) => (
                          active ? current.filter((tag) => tag !== motif.tag) : [...current, motif.tag]
                        ))}
                        className={filterButtonClass(active)}
                      >
                        {motif.label} <span className="ml-1 text-xs text-slate-400">({motif.count.toLocaleString("de-DE")})</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-base font-semibold text-white">4. Schwierigkeitsgrad</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {difficultyOptions.map((option) => (
                    <button key={option.value} type="button" aria-pressed={difficulty === option.value} onClick={() => setDifficulty(option.value)} className={filterButtonClass(difficulty === option.value)}>{option.label}</button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="mate-puzzle-rating" className="flex items-center justify-between gap-2 text-sm font-semibold text-white">
                  Puzzle-Elo <span className="tabular-nums text-amber-200">{rating}</span>
                </label>
                <input id="mate-puzzle-rating" type="range" min="0" max="3000" step="50" value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-3 w-full accent-amber-300" />
                <div className="flex justify-between text-xs text-slate-400"><span>0</span><span>3.000</span></div>
              </div>
            </fieldset>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 bg-slate-950/70 p-3">
              <input type="checkbox" checked={allMatePuzzles} onChange={(event) => setAllMatePuzzles(event.target.checked)} className="mt-1 accent-amber-300" />
              <span><span className="block text-sm font-semibold text-white">Alle Mattaufgaben</span><span className="mt-1 block text-xs leading-5 text-slate-400">Ignoriert Spielphase, Mattlänge, Mattmotiv, Schwierigkeit und Puzzle-Elo.</span></span>
            </label>

            <div>
              <label htmlFor="mate-task-count" className="block text-sm font-semibold text-white">Gewünschte Aufgabenanzahl</label>
              <input id="mate-task-count" type="number" min="1" max="100" step="1" value={taskCount} onChange={(event) => setTaskCount(Math.max(1, Math.min(100, Number(event.target.value) || 1)))} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white" />
            </div>

            <p aria-live="polite" className="text-sm text-slate-300">
              {availablePuzzles.length.toLocaleString("de-DE")} passende Aufgaben · Es werden bis zu {Math.min(taskCount, availablePuzzles.length)} ausgewählt.
            </p>
            {!allMatePuzzles && (!phase || !length || !difficulty) && <p className="text-xs text-slate-400">Wähle für ein gezieltes Training eine Spielphase, Mattlänge und Schwierigkeit aus – oder nutze „Alle Mattaufgaben“. Mattmotive kannst du zusätzlich mehrfach auswählen.</p>}
            <button type="button" onClick={startTraining} disabled={!availablePuzzles.length || (!allMatePuzzles && (!phase || !length || !difficulty))} className="w-full rounded-xl bg-amber-300 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-40">
              Training starten
            </button>
          </section>
        )}

        {screen === "play" && currentPuzzle && game && (
          <section className="mt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-slate-300">Aufgabe {taskIndex + 1} von {batch.length}</span>
              <span className="text-amber-200">Puzzle-Elo {currentPuzzle.rating}</span>
            </div>
            <div className="mx-auto max-w-3xl">
              <MiniChessboard
                fen={fen}
                label={`Mattaufgabe, ${game.turn() === "w" ? "Weiß" : "Schwarz"} am Zug`}
                onSquareClick={canMove ? selectSquare : undefined}
                selected={selected}
                targets={targets}
                orientation={playerColor === "w" ? "white" : "black"}
                variant="tactics"
              />
            </div>
            <p aria-live="polite" role="status" className="mt-3 text-center text-sm text-slate-200">
              {message || `${game.turn() === "w" ? "Weiß" : "Schwarz"} ist am Zug${game.isCheck() ? " – Schach" : ""}`}
            </p>
            {result && (
              <div className="mt-4 flex flex-col items-center gap-3">
                <span className={result === "solved" ? "text-emerald-200" : "text-rose-200"}>{result === "solved" ? "Richtig gelöst" : "Aufgabe nicht gelöst"}</span>
                <button type="button" onClick={nextPuzzle} className="rounded-xl bg-amber-300 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-200">
                  {taskIndex + 1 === batch.length ? "Ergebnis anzeigen" : "Nächste Aufgabe"}
                </button>
              </div>
            )}
          </section>
        )}

        {screen === "summary" && (
          <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center">
            <h2 className="text-xl font-semibold text-white">Training abgeschlossen</h2>
            <p className="mt-3 text-slate-300">Du hast {solvedCount} von {batch.length} Mattaufgaben gelöst.</p>
            <button type="button" onClick={() => setScreen("setup")} className="mt-5 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Filter ändern</button>
          </section>
        )}
      </div>
    </main>
  );
}
