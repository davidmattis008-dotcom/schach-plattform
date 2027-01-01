import type { TacticsPuzzle } from "@/lib/tactics";

export type MatePuzzlePhase = "opening" | "middlegame" | "endgame";
export type MatePuzzleLength = "1" | "2" | "3" | "4" | "5+";
export type MatePuzzleDifficulty = "beginner" | "easy" | "medium" | "hard" | "expert";
export type MatePuzzleMotif = {
  tag: string;
  label: string;
  count: number;
};

export type MatePuzzleFilters = {
  phase: MatePuzzlePhase | null;
  length: MatePuzzleLength | null;
  motifs: string[];
  difficulty: MatePuzzleDifficulty | null;
  rating: number;
  allMatePuzzles: boolean;
};

const mateMotifLabels: Record<string, string> = {
  anastasiaMate: "Anastasia-Matt",
  arabianMate: "Arabisches Matt",
  backRankMate: "Grundreihenmatt",
  balestraMate: "Balestra-Matt",
  blindSwineMate: "Blind-Swine-Matt",
  bodenMate: "Boden-Matt",
  cornerMate: "Eckenmatt",
  doubleBishopMate: "Doppel-Läufer-Matt",
  dovetailMate: "Dovetail-Matt",
  epauletteMate: "Epaulettenmatt",
  hookMate: "Hook-Matt",
  killBoxMate: "Killbox-Matt",
  morphysMate: "Morphy-Matt",
  operaMate: "Opernmatt",
  pillsburysMate: "Pillsbury-Matt",
  smotheredMate: "Ersticktes Matt",
  swallowstailMate: "Swallowtail-Matt",
  triangleMate: "Triangelmatt",
  vukovicMate: "Vukovic-Matt",
};

const difficultyRanges: Record<MatePuzzleDifficulty, [number, number]> = {
  beginner: [0, 599],
  easy: [600, 1199],
  medium: [1200, 1799],
  hard: [1800, 2399],
  expert: [2400, 3000],
};

function getMateLength(themes: string[]): MatePuzzleLength | null {
  const match = themes.find((theme) => /^mateIn\d+$/.test(theme))?.match(/^mateIn(\d+)$/);
  if (!match) return null;
  return Number(match[1]) >= 5 ? "5+" : match[1] as MatePuzzleLength;
}

export function isMatePuzzle(puzzle: TacticsPuzzle): boolean {
  return puzzle.themes.includes("mate") || puzzle.themes.some((theme) => /^mateIn\d+$/.test(theme));
}

export function getAvailableMateMotifs(puzzles: TacticsPuzzle[]): MatePuzzleMotif[] {
  const counts = new Map<string, number>();
  for (const puzzle of puzzles) {
    if (!isMatePuzzle(puzzle)) continue;
    for (const theme of puzzle.themes) {
      if (Object.hasOwn(mateMotifLabels, theme)) counts.set(theme, (counts.get(theme) ?? 0) + 1);
    }
  }
  return Array.from(counts, ([tag, count]) => ({ tag, label: mateMotifLabels[tag], count }))
    .sort((left, right) => left.label.localeCompare(right.label, "de"));
}

export function filterMatePuzzles(
  puzzles: TacticsPuzzle[],
  filters: MatePuzzleFilters,
): TacticsPuzzle[] {
  return puzzles.filter((puzzle) => {
    if (!isMatePuzzle(puzzle)) return false;
    if (filters.allMatePuzzles) return true;
    if (filters.phase && !puzzle.themes.includes(filters.phase)) return false;
    if (filters.length && getMateLength(puzzle.themes) !== filters.length) return false;
    if (filters.motifs.length > 0 && !puzzle.themes.some((theme) => filters.motifs.includes(theme))) return false;
    if (filters.difficulty) {
      const [minimum, maximum] = difficultyRanges[filters.difficulty];
      if (puzzle.rating < minimum || puzzle.rating > maximum) return false;
    }
    return Math.abs(puzzle.rating - filters.rating) <= 150;
  });
}

export function pickMatePuzzleBatch(
  puzzles: TacticsPuzzle[],
  count: number,
  random: () => number = Math.random,
): TacticsPuzzle[] {
  const pool = puzzles.slice();
  const batchSize = Math.max(0, Math.min(pool.length, Math.trunc(count)));
  for (let index = 0; index < batchSize; index += 1) {
    const swapIndex = index + Math.floor(random() * (pool.length - index));
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }
  return pool.slice(0, batchSize);
}
