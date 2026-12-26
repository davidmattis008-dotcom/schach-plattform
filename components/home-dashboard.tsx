"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type TouchEvent, type TransitionEvent, type WheelEvent } from "react";
import { HomeProfileFriends } from "@/components/home-profile-friends";
import { LearningPathHomeCard } from "@/components/learning-path-home-card";
import {
  ACCOUNT_PROGRESS_LOCAL_CHANGE_EVENT,
  ACCOUNT_PROGRESS_UPDATED_EVENT,
  readAccountProgress,
} from "@/lib/account-progress";

type ProgressKey = "opening" | "endgame" | "basics" | "mate";
type CourseProgressTotals = Record<ProgressKey, number>;
type CourseProgress = { counts: Record<ProgressKey, number> } | null;

type LearningCard = {
  title: string;
  href?: string;
  icon: "opening" | "endgame" | "middlegame" | "basics" | "mate";
  accent: string;
  progressKey?: ProgressKey;
};

const progressStorageKeys: Record<ProgressKey, string> = {
  opening: "schach-eroeffnungen-gelernt-v1",
  endgame: "schach-endspiel-lernen-v1",
  basics: "schach-regeln-lernen-v1",
  mate: "schach-mattsetzen-kurs-v1",
};

const learningCards: LearningCard[] = [
  { title: "ERÖFFNUNGEN", href: "/repertoire", icon: "opening", accent: "#d4af37", progressKey: "opening" },
  { title: "ENDSPIELE", href: "/lernen/endspiele", icon: "endgame", accent: "#cfcfcf", progressKey: "endgame" },
  { title: "BASICS", href: "/lernen/regeln", icon: "basics", accent: "#e5e5e5", progressKey: "basics" },
  { title: "MATTSETZEN", href: "/lernen/mattsetzen", icon: "mate", accent: "#d4af37", progressKey: "mate" },
];

function CourseArtwork({ kind }: { kind: LearningCard["icon"] }) {
  if (kind === "opening") {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 180" fill="none" className="h-24 w-28 drop-shadow-[0_9px_8px_rgba(0,0,0,0.3)] sm:h-40 sm:w-44">
        <g transform="rotate(7 110 90)">
          <ellipse cx="110" cy="151" rx="83" ry="12" fill="#151311" fillOpacity=".18" />
          <path d="M21 45c29-4 61 3 89 20 28-17 60-24 89-20v101c-30-2-61 3-89 18-28-15-59-20-89-18V45Z" fill="#65462f" stroke="#493322" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 47c29-4 58 4 86 20 28-16 57-24 86-20" stroke="#9a795b" strokeOpacity=".7" strokeWidth="1" />
          <path d="M28 42c28-3 55 4 79 20v87c-24-15-51-21-79-18V42Z" fill="#fffefa" stroke="#d6d0c4" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M192 42c-28-3-55 4-79 20v87c24-15 51-21 79-18V42Z" fill="#f8f7f2" stroke="#d6d0c4" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M32 47c25-2 49 4 72 18m12 0c23-14 47-20 72-18M32 134c25-2 49 4 72 18m12 0c23-14 47-20 72-18" stroke="#c9c5bc" strokeOpacity=".65" strokeWidth="1" />
          <path d="M31 137c25-2 50 4 75 18m8 0c25-14 50-20 75-18" stroke="#eeeae1" strokeOpacity=".75" strokeWidth="1" />
          <path d="M107 63c1 23 1 53 0 86m6-86c-1 23-1 53 0 86" stroke="#b8a28c" strokeOpacity=".6" strokeWidth="1.5" />
          <g fill="#a8aaa8" fontFamily="Georgia, serif" fontSize="6" fillOpacity=".55">
            <text x="42" y="66">1. e4 e5</text>
            <text x="42" y="129">2. d4 d5</text>
            <text x="131" y="129">3. Sf3 Sc6</text>
          </g>
          <g stroke="#b9b8b3" strokeLinecap="round" strokeOpacity=".72" strokeWidth="1.3">
            <path d="M42 70c9-3 14 3 23 0s15 3 25 0" />
            <path d="M42 81c11-3 16 3 25 0s13 2 21-1" />
            <path d="M42 92c8-2 13 2 21 0s16 2 25-1" />
            <path d="M42 103c11-3 15 2 24 0s14 2 22-1" />
            <path d="M42 114c8-2 13 2 21 0s16 2 25-1" />
            <path d="M129 70c8-3 13 3 22 0s15 3 25 0" />
            <path d="M129 81c10-3 15 3 24 0s13 2 22-1" />
            <path d="M129 92c8-2 13 2 21 0s16 2 25-1" />
            <path d="M129 103c10-3 15 2 24 0s14 2 22-1" />
            <path d="M129 114c8-2 13 2 21 0s16 2 25-1" />
          </g>
          <path d="M25 146c29-2 59 3 85 17 26-14 56-19 85-17" stroke="#493322" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (kind === "endgame") {
    return (
      <svg aria-hidden="true" viewBox="0 0 200 160" fill="none" className="h-28 w-36 drop-shadow-[0_5px_6px_rgba(36,24,16,0.3)] sm:h-40 sm:w-44">
        <ellipse cx="100" cy="145" rx="88" ry="9" fill="#3d291b" fillOpacity=".25" />
        <path d="M42 121 100 111l58 10-12 20-48 5-48-5-8-20Z" fill="#67472f" fillOpacity=".68" stroke="#d8bb92" strokeOpacity=".5" strokeWidth="1.5" />
        <path d="m51 122 49 8 49-8M62 139l38-6 38 6M82 118l6 23m30-23-6 23m-12-12v15" stroke="#dfc39b" strokeOpacity=".42" strokeWidth="1" />

        <path d="M84 44c0-2 2-4 4-4h4v-5h-5v-4h5v-5h4v5h5v4h-5v5h4c2 0 4 2 4 4v3H84v-3Z" fill="#211b18" stroke="#e4d3bd" strokeWidth="1.5" />
        <path d="M84 49h21l-2 12-6 7 6 35 9 9-2 6H79l-2-6 9-9 6-35-6-7-2-12Z" fill="#29221d" stroke="#e4d3bd" strokeWidth="2" strokeLinejoin="round" />
        <path d="M77 117h36l4 8H73l4-8Zm6 9h24l3 5H80l3-5Z" fill="#211b18" stroke="#e4d3bd" strokeWidth="1.5" strokeLinejoin="round" />

        <g transform="translate(20 0)">
          <g transform="rotate(18 139 96)">
            <path d="M126 53c0-2 2-4 4-4h3v-5h-5v-4h5v-5h4v5h5v4h-5v5h3c2 0 4 2 4 4v3h-18v-3Z" fill="#f4ead8" stroke="#69523e" strokeWidth="1.5" />
            <path d="M126 58h18l-2 11-6 7 6 30 8 9-2 6h-36l-2-6 8-9 6-30-6-7-2-11Z" fill="#f2e7d4" stroke="#69523e" strokeWidth="2" strokeLinejoin="round" />
            <path d="M112 121h46l4 8h-54l4-8Zm6 9h34l3 5h-40l3-5Z" fill="#e6d5bc" stroke="#69523e" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    );
  }

  if (kind === "middlegame") {
    return (
      <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" className="h-28 w-28">
        <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="13" stroke="currentColor" strokeOpacity=".75" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="4" fill="currentColor" />
        <path d="M32 3v10M61 32H51M32 61V51M3 32h10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "basics") {
    const boardPoint = (row: number, column: number): [number, number] => {
      const depth = row / 8;
      return [64 - 26 * depth + (92 + 52 * depth) * column / 8, 80 + 51 * depth];
    };
    const squareCenter = (row: number, column: number): [number, number] => {
      const [topLeftX, topY] = boardPoint(row, column);
      const [topRightX] = boardPoint(row, column + 1);
      const [bottomLeftX, bottomY] = boardPoint(row + 1, column);
      const [bottomRightX] = boardPoint(row + 1, column + 1);
      return [(topLeftX + topRightX + bottomLeftX + bottomRightX) / 4, (topY + bottomY) / 2];
    };
    const boardSquares = Array.from({ length: 64 }, (_, index) => {
      const row = Math.floor(index / 8);
      const column = index % 8;
      if ((row + column) % 2 === 0) return null;
      const [topLeftX, topLeftY] = boardPoint(row, column);
      const [topRightX] = boardPoint(row, column + 1);
      const [bottomRightX, bottomRightY] = boardPoint(row + 1, column + 1);
      const [bottomLeftX] = boardPoint(row + 1, column);
      return (
        <path
          key={index}
          d={`M${topLeftX} ${topLeftY}L${topRightX} ${topLeftY}L${bottomRightX} ${bottomRightY}L${bottomLeftX} ${bottomRightY}Z`}
          fill="#8a6448"
        />
      );
    });
    const forkPieces = [
      { type: "knight", row: 4, column: 3, side: "white" },
      { type: "king", row: 2, column: 2, side: "black" },
      { type: "queen", row: 2, column: 4, side: "black" },
    ] as const;
    const boardGrid = [
      ...Array.from({ length: 7 }, (_, index) => {
        const [, topY] = boardPoint(0, index + 1);
        const [topX] = boardPoint(0, index + 1);
        const [bottomX, bottomY] = boardPoint(8, index + 1);
        return `M${topX} ${topY}L${bottomX} ${bottomY}`;
      }),
      ...Array.from({ length: 7 }, (_, index) => {
        const row = index + 1;
        const [leftX, y] = boardPoint(row, 0);
        const [rightX] = boardPoint(row, 8);
        return `M${leftX} ${y}L${rightX} ${y}`;
      }),
    ].join("");

    return (
      <svg aria-hidden="true" viewBox="0 0 220 160" fill="none" className="h-32 w-40 drop-shadow-[0_5px_6px_rgba(9,34,66,0.3)] sm:h-40 sm:w-44">
        <ellipse cx="110" cy="145" rx="91" ry="8" fill="#08294c" fillOpacity=".3" />

        <path d="M29 82c1-18 13-29 31-29 17 0 29 11 31 30l-2 17H32l-3-18Z" fill="#e98c64" stroke="#a94f43" strokeWidth="1.5" />
        <path d="M43 35c-2-11 4-20 15-21 12-1 20 8 18 20l-4 20-8 7-16-3-7-11 2-12Z" fill="#f0c29c" />
        <path d="M39 38c-4-19 5-31 20-31 14 0 23 11 20 28l-5-3-4-12c-5 6-15 10-29 9l-2 9Zm3 1-5 19c-2 7 1 14 6 17l5-9-1-19Zm31-3 7 20c2 8-1 16-7 19l-5-10 2-18Z" fill="#f2c64f" stroke="#c99b34" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M49 42h2m14 0h2m-15 9c4 5 9 5 13 0" stroke="#744b3a" strokeWidth="2" strokeLinecap="round" />
        <circle cx="46" cy="48" r="2.5" fill="#e69d89" fillOpacity=".65" />
        <circle cx="71" cy="48" r="2.5" fill="#e69d89" fillOpacity=".65" />
        <path d="M50 82c7 5 15 7 22 4m-28 2 17 13 16-12" stroke="#f0c29c" strokeWidth="5" strokeLinecap="round" />

        <path d="M132 82c2-18 13-28 30-28 17 0 28 11 29 29l-2 17h-54l-3-18Z" fill="#548c9f" stroke="#315d73" strokeWidth="1.5" />
        <path d="M145 35c-1-11 5-19 16-19 12 0 19 8 17 20l-3 19-8 7-16-3-7-11 1-13Z" fill="#e7b58c" />
        <path d="M141 38c-3-17 5-28 20-28 15 0 23 11 19 28l-6-2-4-12c-5 6-15 9-27 8l-2 7Z" fill="#5b3b2e" stroke="#392a24" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M151 41h2m14 0h2m-15 10c4 5 9 5 13 0" stroke="#704838" strokeWidth="2" strokeLinecap="round" />
        <circle cx="148" cy="48" r="2.5" fill="#d98f7a" fillOpacity=".65" />
        <circle cx="173" cy="48" r="2.5" fill="#d98f7a" fillOpacity=".65" />
        <path d="M145 88 130 99m39-11 16 10" stroke="#e7b58c" strokeWidth="5" strokeLinecap="round" />

        <path d="M20 103h180l-8 11H28l-8-11Z" fill="#795138" stroke="#d0a272" strokeWidth="1.5" />
        <path d="M31 114h158l-4 26H36l-5-26Z" fill="#64442f" stroke="#47301f" strokeWidth="1.5" />
        <path d="M43 114v23m134-23v23M49 119h122" stroke="#a9784f" strokeOpacity=".7" strokeWidth="2" />

        <path d="m60 76 100 0 30 59H30l30-59Z" fill="#795138" stroke="#47301f" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m64 80 92 0 26 51H38l26-51Z" fill="#fffdf6" />
        {boardSquares}
        <path d={boardGrid} stroke="#795138" strokeOpacity=".72" strokeWidth=".55" />
        <path d="m64 80 92 0 26 51M38 131h144" stroke="#fffdf6" strokeOpacity=".8" strokeWidth="1" />
        {forkPieces.map((piece) => {
          const [x, y] = squareCenter(piece.row, piece.column);
          const fill = piece.side === "white" ? "#fff8e9" : "#263d52";
          const outline = piece.side === "white" ? "#76543c" : "#e4eef5";
          return (
            <g key={piece.type} transform={`translate(${x} ${y})`}>
              <g transform="scale(1.35)" stroke={outline} strokeWidth=".65" strokeLinejoin="round">
                {piece.type === "knight" ? (
                  <>
                    <path d="M-3.1 2.35h6.2l-.45-.85-1.45-.55.1-.9-1.05-.9.65-1.15-1.35-1.05-1.85.95-.65 1.2-1.1.45.55 1.15Z" fill={fill} />
                    <circle cx="1.05" cy="-1.25" r=".32" fill={outline} stroke="none" />
                    <path d="M-1.8 1.05h3.9" stroke={outline} strokeWidth=".45" />
                  </>
                ) : piece.type === "king" ? (
                  <>
                    <path d="M-.35-2.8v.7h-.8v.55h.8v.65h-1.25c-.65 0-1.05.45-1.05 1v.45h5.3v-.45c0-.55-.4-1-1.05-1H.35v-.65h.8v-.55h-.8v-.7H-.35Z" fill={fill} />
                    <path d="M-1.8.6h3.6l-.35.65.55.8.6.9-.45.65h-4.35l-.45-.65.6-.9.55-.8-.3-.65Z" fill={fill} />
                    <path d="M-2.5 3.5h5l.45.65h-5.9l.45-.65Zm.6.8h3.8l.35.55h-4.5l.35-.55Z" fill={fill} />
                    <path d="M-1.1 1.05h2.2M-1.65 3.05h3.3" stroke={outline} strokeWidth=".4" />
                  </>
                ) : (
                  <>
                    <path d="m-2.5-1.85.6-1.05.7.75 1.2-.8 1.1.8.7-.75.7 1.05-.45.75v.7l1.25 1.55-.4.55h-6.2l-.4-.55 1.25-1.55v-.7l-.45-.75Z" fill={fill} />
                    <circle cx="-1.9" cy="-2.7" r=".38" fill={fill} />
                    <circle cx="0" cy="-3.05" r=".38" fill={fill} />
                    <circle cx="1.9" cy="-2.7" r=".38" fill={fill} />
                    <path d="M-2.4 2.45h4.8l.45.65h-5.7l.45-.65Zm.5.8h3.8l.35.55h-4.5l.35-.55Z" fill={fill} />
                    <path d="M-1.4.65h2.8" stroke={outline} strokeWidth=".4" />
                  </>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    );
  }

  const matePoint = (row: number, column: number): [number, number] => {
    const depth = row / 4;
    return [44 - 28 * depth + (132 + 56 * depth) * column / 5, 34 + 96 * depth];
  };
  const mateCenter = (row: number, column: number): [number, number] => {
    const [topLeftX, topY] = matePoint(row, column);
    const [topRightX] = matePoint(row, column + 1);
    const [bottomLeftX, bottomY] = matePoint(row + 1, column);
    const [bottomRightX] = matePoint(row + 1, column + 1);
    return [(topLeftX + topRightX + bottomLeftX + bottomRightX) / 4, (topY + bottomY) / 2];
  };
  const mateSquares = Array.from({ length: 20 }, (_, index) => {
    const row = Math.floor(index / 5);
    const column = index % 5;
    if ((row + column) % 2 === 0) return null;
    const [topLeftX, topY] = matePoint(row, column);
    const [topRightX] = matePoint(row, column + 1);
    const [bottomRightX, bottomRightY] = matePoint(row + 1, column + 1);
    const [bottomLeftX] = matePoint(row + 1, column);
    return (
      <path
        key={index}
        d={`M${topLeftX} ${topY}L${topRightX} ${topY}L${bottomRightX} ${bottomRightY}L${bottomLeftX} ${bottomRightY}Z`}
        fill="#805b3f"
      />
    );
  });
  const mateGrid = [
    ...Array.from({ length: 4 }, (_, index) => {
      const [topX, topY] = matePoint(0, index + 1);
      const [bottomX, bottomY] = matePoint(4, index + 1);
      return `M${topX} ${topY}L${bottomX} ${bottomY}`;
    }),
    ...Array.from({ length: 3 }, (_, index) => {
      const row = index + 1;
      const [leftX, y] = matePoint(row, 0);
      const [rightX] = matePoint(row, 5);
      return `M${leftX} ${y}L${rightX} ${y}`;
    }),
  ].join("");
  const matePieces = [
    { type: "white-king", row: 0, column: 1 },
    { type: "queen", row: 0, column: 3 },
    { type: "black-king", row: 2, column: 1 },
  ] as const;

  return (
    <svg aria-hidden="true" viewBox="0 0 220 160" fill="none" className="h-28 w-32 drop-shadow-[0_5px_6px_rgba(28,31,37,0.3)] sm:h-40 sm:w-44">
      <ellipse cx="110" cy="143" rx="92" ry="8" fill="#252931" fillOpacity=".28" />
      <path d="m40 30 140 0 30 104H10l30-104Z" fill="#795138" stroke="#47301f" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m44 34 132 0 28 96H16l28-96Z" fill="#fffdf6" />
      {mateSquares}
      <path d={mateGrid} stroke="#795138" strokeWidth=".9" />
      <path d="m44 34 132 0 28 96M16 130h188" stroke="#d0a783" strokeWidth="1.1" />
      <path d="M130 52 82 88" stroke="#a33d49" strokeOpacity=".72" strokeWidth="1.8" strokeDasharray="3 3" />
      <path d="m84 82-3 7 7-2" stroke="#a33d49" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <g stroke="#bd5960" strokeWidth="1.6" strokeLinecap="round">
        <path d="m76 64 5 5m0-5-5 5m-34 21 5 5m0-5-5 5m34 23 5 5m0-5-5 5" />
      </g>
      {matePieces.map((piece) => {
        const [x, y] = mateCenter(piece.row, piece.column);
        const light = piece.type === "white-king";
        const fill = light ? "#f8f5ec" : "#28303a";
        const outline = light ? "#62594e" : "#e8eaec";
        return (
          <g key={piece.type} transform={`translate(${x} ${y})`} stroke={outline} strokeLinejoin="round">
            {piece.type === "queen" ? (
              <g strokeWidth="1.35">
                <path d="m-9 4 1-6 3 2 2-8 3 6 3-6 2 8 3-2 1 6-2 3h-14l-2-3Z" fill={fill} />
                <circle cx="-5" cy="-8" r="1.4" fill={fill} />
                <circle cx="0" cy="-11" r="1.6" fill={fill} />
                <circle cx="5" cy="-8" r="1.4" fill={fill} />
                <path d="M-7 1h14M-10 5h20l2 3h-24l2-3Zm3 5h14l2 3h-18l2-3Z" fill={fill} />
                <path d="M-5-1h10" stroke={outline} strokeWidth="1" />
              </g>
            ) : (
              <g strokeWidth="1.4">
                <path d="M-.8-22v5h-4v2.5h4v4h-2.5c-2 0-3.5 1.5-3.5 3.5v2h14v-2c0-2-1.5-3.5-3.5-3.5H1.2v-4h4v-2.5h-4v-5h-2Z" fill={fill} />
                <path d="M-6-3h12l-1.5 4 3 7 3 3-1.5 2h-18l-1.5-2 3-3 3-7L-6-3Z" fill={fill} />
                <path d="M-12 13h24l2 2H-14l2-2Zm3 4H9l2 2H-11l2-2Z" fill={fill} />
                <path d="M-4 0h8m-7 10h6" stroke={outline} strokeWidth="1" strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function LearningCardView({
  card,
  progress,
  total,
  index,
  active,
}: {
  card: LearningCard;
  progress: number | null;
  total: number;
  index: number;
  active: boolean;
}) {
  const planned = !card.href;
  const opening = card.icon === "opening";
  const endgame = card.icon === "endgame";
  const basics = card.icon === "basics";
  const mate = card.icon === "mate";
  const contents = (
    <div className="relative z-10 flex h-full w-full items-center justify-between gap-1 sm:gap-2">
      <div className="min-w-0">
        <h3 className={`${opening ? "text-[clamp(1rem,4.9vw,1.125rem)]" : mate ? "text-[clamp(1rem,5.3vw,1.25rem)]" : "text-xl"} font-bold tracking-tight text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)] sm:text-2xl`}>{card.title}</h3>
        {!opening && !endgame && !basics && !mate && (
          <p className={`mt-2 text-sm font-medium ${planned ? "text-neutral-500" : "text-[#e7c95c]/80"}`}>
            {planned
              ? "Geplant"
              : `${progress === null ? "–" : progress.toLocaleString("de-DE")}/${total.toLocaleString("de-DE")}`}
          </p>
        )}
      </div>
      <span
        aria-hidden="true"
        className={opening
          ? "flex h-24 w-28 shrink-0 items-center justify-center sm:h-40 sm:w-44"
          : endgame
            ? "flex h-28 w-36 shrink-0 items-center justify-center sm:h-40 sm:w-44"
            : basics
              ? "flex h-32 w-40 shrink-0 items-center justify-center sm:h-40 sm:w-44"
              : mate
                ? "flex h-28 w-32 shrink-0 items-center justify-center sm:h-40 sm:w-44"
                : "dashboard-card-art flex h-32 w-32 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/15 bg-[#d4af37]/[0.025]"}
        style={opening || endgame || basics || mate ? undefined : { color: card.accent }}
      >
        <CourseArtwork kind={card.icon} />
      </span>
    </div>
  );
  const className = opening
    ? "dashboard-enter dashboard-card relative isolate flex h-44 w-full items-center overflow-hidden rounded-lg border border-[#b5aaa0] bg-[#e7e7e3] p-3 text-left shadow-lg shadow-black/20 sm:h-48 sm:p-4 md:px-6"
    : endgame
      ? "dashboard-enter dashboard-card relative isolate flex h-44 w-full items-center overflow-hidden rounded-lg border border-[#b87878] bg-gradient-to-br from-[#a83e48] via-[#7b2630] to-[#3c111a] p-3 text-left shadow-lg shadow-black/20 sm:h-48 sm:p-4 md:px-6"
      : basics
        ? "dashboard-enter dashboard-card relative isolate flex h-44 w-full items-center overflow-hidden rounded-lg border border-[#75a6cf] bg-gradient-to-br from-[#79b8df] via-[#397dad] to-[#12345f] p-3 text-left shadow-lg shadow-black/20 sm:h-48 sm:p-4 md:px-6"
        : mate
          ? "dashboard-enter dashboard-card relative isolate flex h-44 w-full items-center overflow-hidden rounded-lg border border-[#d2d4d9] bg-gradient-to-br from-[#c5c8ce] via-[#898e98] to-[#464b55] p-3 text-left shadow-lg shadow-black/20 sm:h-48 sm:p-4 md:px-6"
      : `dashboard-enter dashboard-card flex h-44 w-full items-center rounded-lg border border-[#d4af37]/15 bg-gradient-to-br from-neutral-900 to-neutral-950 p-4 text-left shadow-lg shadow-black/20 sm:h-48 sm:px-6 ${planned ? "cursor-default" : "cursor-default"}`;
  const openingNotation = opening && (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-neutral-950/85 via-neutral-900/65 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute left-[8%] top-[15%] -rotate-6 font-serif text-base text-white/20 sm:text-lg">1. e4 e5</span>
        <span className="absolute left-[12%] bottom-[14%] rotate-3 font-serif text-sm text-white/20 sm:text-base">2. d4 d5</span>
        <span className="absolute left-[38%] top-[18%] -rotate-3 font-serif text-sm text-white/20 sm:text-base">3. Sf3 Sc6</span>
      </div>
    </>
  );
  const endgameNotation = endgame && (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#3b2024]/55 via-[#4a242a]/25 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[9%] top-[14%] -rotate-6 font-serif text-sm text-[#ffe5d8]/25 sm:text-base">1. Kf4 Kf6</span>
        <span className="absolute left-[18%] bottom-[13%] rotate-3 font-serif text-xs text-[#ffe5d8]/20 sm:text-sm">2. Ke4 Ke6</span>
        <span className="absolute left-[42%] top-[18%] -rotate-3 font-serif text-xs text-[#ffe5d8]/20 sm:text-sm">3. Kd5 Kd7</span>
      </div>
    </>
  );
  const basicsPatterns = basics && (
    <svg aria-hidden="true" viewBox="0 0 320 176" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full fill-[#e8f5ff] opacity-[0.13]">
      <g fontFamily="Georgia, serif" fontSize="15">
        <text x="16" y="35">♘</text>
        <text x="44" y="25">♜</text>
        <text x="49" y="49">♚</text>
        <text x="104" y="34">♗</text>
        <text x="134" y="34">♞</text>
        <text x="164" y="34">♚</text>
        <text x="236" y="146">♖</text>
        <text x="266" y="146">♚</text>
        <text x="296" y="146">♕</text>
      </g>
      <g fill="none" stroke="#e8f5ff" strokeLinecap="round" strokeWidth="1.2">
        <path d="m29 31 13-7m-13 7 18 15M117 29h36m-4-4 4 4-4 4m98 106h51m-5-4 5 4-5 4" />
        <path d="M83 91c20-8 32-9 49-4m-7-5 7 5-8 3" />
        <path d="M191 48c18 9 24 19 29 36m-6-7 6 7 1-9" />
      </g>
    </svg>
  );
  const matePatterns = mate && (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#343941]/65 via-[#4b5058]/30 to-transparent" />
      <svg aria-hidden="true" viewBox="0 0 320 176" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full fill-[#f7f8fa] opacity-[0.14]">
        <g fontFamily="Georgia, serif" fontSize="15">
          <text x="18" y="36">♖</text>
          <text x="43" y="36">♖</text>
          <text x="68" y="36">♚</text>
          <text x="125" y="151">♔</text>
          <text x="151" y="151">♕</text>
          <text x="177" y="151">♚</text>
          <text x="237" y="35">♗</text>
          <text x="260" y="53">♗</text>
          <text x="286" y="35">♚</text>
        </g>
        <g fill="none" stroke="#f7f8fa" strokeLinecap="round" strokeWidth="1.2">
          <path d="M27 42v19m-4-4 4 4 4-4M52 42v19m-4-4 4 4 4-4M247 39l10 10m-5-1 5 1-1-5m18-9-10 16m6-4 4 1-1-5" />
          <path d="M108 132h82m-5-4 5 4-5 4M226 25l15 15m-6-2 6 2-2-6" />
        </g>
      </svg>
    </>
  );
  const style = { animationDelay: `${index * 70}ms` };

  return (
    <div aria-hidden={!active} aria-disabled={planned || undefined} className={`${className} ${planned ? "opacity-90" : ""}`} style={style}>
      {openingNotation}
      {endgameNotation}
      {basicsPatterns}
      {matePatterns}
      {contents}
    </div>
  );
}

export function TrainingCourseCards() {
  return (
    <nav aria-label="Trainingsbereiche" className="grid gap-3 sm:grid-cols-2">
      {learningCards.map((card, index) => {
        const cardView = (
          <LearningCardView
            card={card}
            index={index}
            progress={null}
            total={0}
            active
          />
        );
        return card.href
          ? (
              <Link
                key={card.title}
                href={card.href}
                className="block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
              >
                {cardView}
              </Link>
            )
          : <div key={card.title}>{cardView}</div>;
      })}
    </nav>
  );
}

export function HomeDashboard({
  progressTotals,
  openingVariantIds,
}: {
  progressTotals: CourseProgressTotals;
  openingVariantIds: string[];
}) {
  const [progress, setProgress] = useState<CourseProgress>(null);
  const [accountProgressReady, setAccountProgressReady] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(1);
  const [carouselTransition, setCarouselTransition] = useState(true);
  const touchStartX = useRef<number | null>(null);
  const wheelLockedUntil = useRef(0);

  const slides = [
    { card: learningCards[learningCards.length - 1], clone: true },
    ...learningCards.map((card) => ({ card, clone: false })),
    { card: learningCards[0], clone: true },
  ];

  useEffect(() => {
    function refreshProgress() {
      if (!accountProgressReady) {
        setProgress(null);
        return;
      }
      try {
        const saved = readAccountProgress();
        const openingKeys = Array.isArray(saved[progressStorageKeys.opening])
          ? saved[progressStorageKeys.opening] as string[]
          : [];
        const validOpeningKeys = new Set(openingVariantIds.flatMap((id) => [`${id}:w`, `${id}:b`]));
        const completedOpeningKeys = Array.from(new Set(openingKeys.filter((key) => validOpeningKeys.has(key))));
        setProgress({
          counts: {
            opening: completedOpeningKeys.length,
            endgame: Array.isArray(saved[progressStorageKeys.endgame]) ? new Set(saved[progressStorageKeys.endgame] as string[]).size : 0,
            basics: Array.isArray(saved[progressStorageKeys.basics]) ? new Set(saved[progressStorageKeys.basics] as string[]).size : 0,
            mate: Array.isArray(saved[progressStorageKeys.mate]) ? new Set(saved[progressStorageKeys.mate] as string[]).size : 0,
          },
        });
      } catch (error) {
        console.error("Lernfortschritt konnte nicht geladen werden:", error);
        setProgress(null);
      }
    }

    refreshProgress();
    window.addEventListener(ACCOUNT_PROGRESS_UPDATED_EVENT, refreshProgress);
    window.addEventListener(ACCOUNT_PROGRESS_LOCAL_CHANGE_EVENT, refreshProgress);
    window.addEventListener("storage", refreshProgress);
    return () => {
      window.removeEventListener(ACCOUNT_PROGRESS_UPDATED_EVENT, refreshProgress);
      window.removeEventListener(ACCOUNT_PROGRESS_LOCAL_CHANGE_EVENT, refreshProgress);
      window.removeEventListener("storage", refreshProgress);
    };
  }, [accountProgressReady, openingVariantIds]);

  useEffect(() => {
    if (carouselTransition) return;
    const frame = window.requestAnimationFrame(() => setCarouselTransition(true));
    return () => window.cancelAnimationFrame(frame);
  }, [carouselTransition]);

  function finishCarouselTransition(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (carouselIndex === 0) {
      setCarouselTransition(false);
      setCarouselIndex(learningCards.length);
    } else if (carouselIndex === slides.length - 1) {
      setCarouselTransition(false);
      setCarouselIndex(1);
    }
  }

  function moveCarousel(direction: -1 | 1) {
    const lastIndex = slides.length - 1;
    setCarouselIndex((index) => {
      if (index === 0 || index === lastIndex) return index;
      return index + direction;
    });
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX;
    const distance = endX === undefined ? 0 : touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(distance) < 40) return;
    moveCarousel(distance > 0 ? 1 : -1);
  }

  function handleCarouselWheel(event: WheelEvent<HTMLDivElement>) {
    if (Math.abs(event.deltaX) < 30 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const now = performance.now();
    if (now < wheelLockedUntil.current) return;
    wheelLockedUntil.current = now + 500;
    moveCarousel(event.deltaX > 0 ? 1 : -1);
  }

  const activeSlide = slides[carouselIndex];

  return (
    <main className="min-h-screen bg-transparent px-4 pb-8 pt-5 text-white sm:px-7 md:px-8 md:pt-8">
      <HomeProfileFriends onAccountProgressReady={setAccountProgressReady}>
        <section aria-labelledby="play-heading" className="dashboard-enter flex flex-col gap-4 rounded-2xl border border-[#d4af37]/25 bg-gradient-to-br from-[#1a1811] to-[#0b0c0d] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.3)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e7c95c]">Schach spielen</p>
            <h2 id="play-heading" className="mt-1 text-lg font-bold text-white sm:text-xl">Spiele gegen den Computer</h2>
            <p className="mt-1 text-sm text-neutral-400">Wähle Gegner, Farbe und Bedenkzeit für deine Partie.</p>
          </div>
          <Link
            href="/bot?elo=600&custom=false"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#d4af37] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#e7c95c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Partie vorbereiten <span aria-hidden="true">→</span>
          </Link>
        </section>
        <LearningPathHomeCard />
        <section aria-labelledby="learning-heading" className="dashboard-enter" style={{ animationDelay: "90ms" }}>
          <div className="mb-3 flex items-end justify-between gap-3 border-b border-[#d4af37]/20 pb-3">
            <h2 id="learning-heading" className="text-xl font-bold tracking-tight sm:text-2xl">Was möchtest du lernen?</h2>
          </div>

          <div className="relative">
            <div
              className="overflow-hidden py-2"
              onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
              onTouchEnd={handleTouchEnd}
              onWheel={handleCarouselWheel}
              style={{ touchAction: "pan-y" }}
            >
              <div
                onTransitionEnd={finishCarouselTransition}
                className={`flex ${carouselTransition ? "transition-transform duration-500 ease-[cubic-bezier(.22,.61,.36,1)]" : "transition-none"}`}
                style={{
                  width: `${slides.length * 90}%`,
                  marginLeft: "5%",
                  transform: `translateX(-${(carouselIndex / slides.length) * 100}%)`,
                }}
              >
                {slides.map(({ card, clone }, index) => (
                  <div key={`${card.title}-${index}`} className="px-0.5" style={{ flex: `0 0 ${100 / slides.length}%` }}>
                    <LearningCardView
                      card={card}
                      index={index}
                      progress={card.progressKey && progress ? progress.counts[card.progressKey] : null}
                      total={card.progressKey ? progressTotals[card.progressKey] : 0}
                      active={index === carouselIndex}
                    />
                  </div>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => moveCarousel(-1)} aria-label="Vorheriges Lernthema" className="absolute left-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/20 text-xl text-neutral-900/90 shadow-lg backdrop-blur-sm transition hover:scale-110 hover:border-white/50 hover:bg-white/35">
              ‹
            </button>
            <button type="button" onClick={() => moveCarousel(1)} aria-label="Nächstes Lernthema" className="absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/20 text-xl text-neutral-900/90 shadow-lg backdrop-blur-sm transition hover:scale-110 hover:border-white/50 hover:bg-white/35">
              ›
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            Lernthema {activeSlide?.card.title ?? ""}
          </span>
        </section>
      </HomeProfileFriends>
    </main>
  );
}
