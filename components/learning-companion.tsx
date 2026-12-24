"use client";

import type { LearningCompanionKind } from "@/lib/learning-companion";

export function LearningCompanionAvatar({
  kind,
  name,
  compact = false,
}: {
  kind: LearningCompanionKind;
  name: string;
  compact?: boolean;
}) {
  const isGirl = kind === "girl";
  return (
    <div className={`learning-companion ${compact ? "learning-companion--compact" : ""}`} title={name}>
      <svg aria-label={`${name}, dein Lernbegleiter`} role="img" viewBox="0 0 92 112" fill="none">
        <ellipse cx="46" cy="104" rx="24" ry="5" fill="#050606" fillOpacity=".55" />
        {isGirl ? (
          <path d="M24 58c-7-25 3-46 22-46 20 0 29 21 22 46l-8 13H32l-8-13Z" fill="#e8c98b" />
        ) : (
          <path d="M27 38c2-18 12-27 25-27 14 0 22 9 21 27-13-6-30-6-46 0Z" fill="#5b402e" />
        )}
        <circle cx="46" cy="46" r="24" fill="#f0c29f" />
        {isGirl ? (
          <>
            <path d="M23 45c0-21 10-33 23-33 14 0 24 12 24 33-8-4-13-11-16-20-7 11-17 17-31 20Z" fill="#efc96f" />
            <path d="M25 44c-1 23 4 42 21 49" stroke="#efc96f" strokeWidth="8" strokeLinecap="round" />
            <path d="M67 44c1 23-4 42-21 49" stroke="#efc96f" strokeWidth="8" strokeLinecap="round" />
          </>
        ) : (
          <path d="M22 43c2-20 12-31 25-31 12 0 21 8 23 24-11-6-28-10-48 7Z" fill="#70482f" />
        )}
        <circle cx="37" cy="47" r="2" fill="#27211d" />
        <circle cx="55" cy="47" r="2" fill="#27211d" />
        <path d="M39 57c4 3 10 3 14 0" stroke="#9f5d4d" strokeWidth="2" strokeLinecap="round" />
        <path d="M30 67c9-5 23-5 32 0l8 29H22l8-29Z" fill={isGirl ? "#bca46a" : "#6f7e68"} />
        <path d="m46 69 8 7-8 20-8-20 8-7Z" fill="#d4af37" />
        <path d="M28 74 15 88M64 74l13 14" stroke="#f0c29f" strokeWidth="8" strokeLinecap="round" />
        <path d="M15 88c-6 4-7 9-2 12M77 88c6 4 7 9 2 12" stroke="#f0c29f" strokeWidth="6" strokeLinecap="round" />
        <path d="M31 96h30v7H31z" fill="#292b2b" />
      </svg>
      {!compact && <span className="learning-companion__name">{name}</span>}
    </div>
  );
}
