import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { filterMatePuzzles, getAvailableMateMotifs, isMatePuzzle, pickMatePuzzleBatch } from "../lib/mate-puzzle-filters.ts";

const puzzles = JSON.parse(await readFile(new URL("../lib/tactics-data.json", import.meta.url), "utf8"));
const motifs = getAvailableMateMotifs(puzzles);
const motifTags = new Set(motifs.map((motif) => motif.tag));
const actualMotifTags = new Set(puzzles.filter(isMatePuzzle).flatMap((puzzle) => (
  puzzle.themes.filter((theme) => /Mate$/.test(theme))
)));
assert.deepEqual(
  [...motifTags].sort(),
  [...actualMotifTags].sort(),
  "Show every available named mate motif and no unavailable motif.",
);
assert.ok(motifs.some((motif) => motif.tag === "backRankMate"), "Show available back-rank mate puzzles.");
assert.ok(motifs.some((motif) => motif.tag === "smotheredMate"), "Show available smothered mate puzzles.");
assert.ok(motifs.some((motif) => motif.tag === "anastasiaMate"), "Show available Anastasia mate puzzles.");
assert.ok(motifs.some((motif) => motif.tag === "arabianMate"), "Show available Arabian mate puzzles.");
assert.ok(!motifTags.has("scholarsMate"), "Do not show unsupported Scholar's Mate filter.");
assert.ok(!motifTags.has("foolsMate"), "Do not show unsupported Fool's Mate filter.");
assert.ok(!motifTags.has("legalMate"), "Do not show unsupported Legal's Mate filter.");

const allMatePuzzles = filterMatePuzzles(puzzles, {
  phase: null,
  length: null,
  motifs: [],
  difficulty: null,
  rating: 0,
  allMatePuzzles: true,
});

assert.ok(allMatePuzzles.length > 0, "The tactics library should contain mate puzzles.");
assert.ok(allMatePuzzles.every(isMatePuzzle), "The all-mate option must exclude non-mate puzzles.");

const filtered = filterMatePuzzles(puzzles, {
  phase: "endgame",
  length: "2",
  motifs: [],
  difficulty: "medium",
  rating: 1500,
  allMatePuzzles: false,
});
assert.ok(filtered.length > 0, "Expected matching endgame mate-in-two puzzles.");
assert.ok(filtered.every((puzzle) => (
  puzzle.themes.includes("endgame")
  && puzzle.themes.includes("mateIn2")
  && puzzle.rating >= 1200
  && puzzle.rating < 1800
  && Math.abs(puzzle.rating - 1500) <= 150
)), "Phase, length, difficulty and Elo filters must all apply.");

const multiMotif = filterMatePuzzles(puzzles, {
  phase: null,
  length: null,
  motifs: ["arabianMate", "backRankMate"],
  difficulty: null,
  rating: 1500,
  allMatePuzzles: false,
});
assert.ok(multiMotif.length > 0, "Selected available motifs should return matching puzzles.");
assert.ok(multiMotif.every((puzzle) => (
  puzzle.themes.includes("arabianMate") || puzzle.themes.includes("backRankMate")
)), "Multiple selected motifs must match puzzles containing any selected motif.");

const allMotifs = filterMatePuzzles(puzzles, {
  phase: null,
  length: null,
  motifs: [],
  difficulty: null,
  rating: 1500,
  allMatePuzzles: false,
});
assert.ok(allMotifs.length > multiMotif.length, "All motifs must leave the motif filter unrestricted.");

const unrestricted = filterMatePuzzles(puzzles, {
  phase: "opening",
  length: "1",
  motifs: ["arabianMate"],
  difficulty: "beginner",
  rating: 0,
  allMatePuzzles: true,
});
assert.deepEqual(unrestricted.map((puzzle) => puzzle.id), allMatePuzzles.map((puzzle) => puzzle.id));

const batch = pickMatePuzzleBatch(allMatePuzzles, 25, () => 0.5);
assert.equal(batch.length, 25);
assert.equal(new Set(batch.map((puzzle) => puzzle.id)).size, 25, "A training batch must not repeat puzzles.");

console.log(`Validated ${allMatePuzzles.length} mate puzzles and all filter combinations.`);
