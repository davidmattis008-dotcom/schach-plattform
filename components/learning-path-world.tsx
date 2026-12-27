"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LearningPathExercise } from "@/components/learning-path-exercise";
import {
  getLearningPath,
  LEARNING_SKILL_LEVELS,
  LEARNING_SKILL_LEVEL_LABELS,
  toLearningSkillLevel,
  type LearningSkillLevel,
  type RatingSkillLevel,
} from "@/lib/learning-paths";
import {
  getLearningPathStatus,
  type SavedLearningLevelProgress,
} from "@/lib/learning-path-progress";

const skillLevelDescriptions: Record<LearningSkillLevel, string> = {
  beginner: "Regeln, Figurenentwicklung und erste einfache Endspiele.",
  advanced_beginner: "Aktive Figuren, taktische Muster und Bauernendspiele.",
  intermediate: "Variantenberechnung, strategische Pläne und Endspieltechnik.",
  advanced: "Tiefe Berechnung, Prophylaxe und praktische Verwertung.",
  expert: "Komplexe Varianten, dynamisches Gleichgewicht und Präzision.",
};

const firstLevelBySkill: Record<LearningSkillLevel, string> = {
  beginner: "beginner-center",
  advanced_beginner: "advanced-beginner-opening-mate",
  intermediate: "intermediate-opening-candidate",
  advanced: "advanced-opening-sacrifice",
  expert: "expert-opening-preparation",
};

function isLearningSkillLevel(value: string): value is LearningSkillLevel {
  return LEARNING_SKILL_LEVELS.some((level) => level === value);
}

function isRatingSkillLevel(value: string): value is RatingSkillLevel {
  return ["beginner", "casual", "intermediate", "advanced", "expert"].includes(value);
}

function readLockedAt(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const lockedAt = "skillLevelLockedAt" in value
    ? value.skillLevelLockedAt
    : "lockedAt" in value
      ? value.lockedAt
      : null;
  return typeof lockedAt === "string" ? lockedAt : null;
}

export function LearningPathWorld() {
  const [userId, setUserId] = useState<string | null>(null);
  const [skillLevel, setSkillLevel] = useState<LearningSkillLevel | null>(null);
  const [pendingSkillLevel, setPendingSkillLevel] = useState<LearningSkillLevel | null>(null);
  const [lockedAt, setLockedAt] = useState<string | null>(null);
  const [progress, setProgress] = useState<SavedLearningLevelProgress[]>([]);
  const [activeLessonId, setActiveLessonId] = useState("");
  const [activeIslandId, setActiveIslandId] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingLevel, setSavingLevel] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retry, setRetry] = useState(0);
  const loadProgress = useCallback(async (level: LearningSkillLevel) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("account_learning_path_progress")
      .select("level_id, attempts, completed_at")
      .eq("user_id", userId)
      .eq("skill_level", level)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    const records = (data ?? []) as SavedLearningLevelProgress[];
    setProgress(records);
    if (records.some((record) => record.level_id === firstLevelBySkill[level] && record.completed_at)) {
      setLockedAt((current) => current ?? new Date().toISOString());
    }
    return records;
  }, [userId]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setErrorMessage("");
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!active) return;
        if (!user) {
          setUserId(null);
          setLoading(false);
          return;
        }
        setUserId(user.id);
        const { data: preference, error: preferenceError } = await supabase
          .from("account_learning_paths")
          .select("skill_level, skill_level_locked_at")
          .eq("user_id", user.id)
          .maybeSingle();
        if (preferenceError) throw preferenceError;
        if (!active) return;

        if (preference && isLearningSkillLevel(preference.skill_level)) {
          setSkillLevel(preference.skill_level);
          setPendingSkillLevel(preference.skill_level);
          setLockedAt(preference.skill_level_locked_at);
          const { data: records, error: progressError } = await supabase
            .from("account_learning_path_progress")
            .select("level_id, attempts, completed_at")
            .eq("user_id", user.id)
            .eq("skill_level", preference.skill_level)
            .order("updated_at", { ascending: false });
          if (progressError) throw progressError;
          if (!active) return;
          setProgress((records ?? []) as SavedLearningLevelProgress[]);
        } else {
          const { data: placement, error: placementError } = await supabase
            .from("player_rating_placements")
            .select("skill_level")
            .eq("user_id", user.id)
            .maybeSingle();
          if (placementError) throw placementError;
          if (placement && isRatingSkillLevel(placement.skill_level)) {
            const suggested = toLearningSkillLevel(placement.skill_level);
            setPendingSkillLevel(suggested);
          }
          setSkillLevel(null);
          setLockedAt(null);
          setProgress([]);
        }
      } catch (error) {
        console.error("Der Lernpfad konnte nicht geladen werden:", error);
        if (active) setErrorMessage("Dein Lernpfad konnte nicht geladen werden. Bitte versuche es erneut.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    if (!skillLevel) return;
    const hashId = window.location.hash.slice(1);
    const island = getLearningPath(skillLevel).islands.find((item) =>
      item.lessons.some((lesson) => lesson.id === hashId),
    );
    if (!island) return;
    const frame = window.requestAnimationFrame(() => {
      setActiveIslandId(island.id);
      setActiveLessonId(hashId);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [skillLevel]);

  useEffect(() => {
    if (!activeIslandId) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveIslandId("");
        setActiveLessonId("");
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIslandId]);

  const path = skillLevel ? getLearningPath(skillLevel) : null;
  const status = path ? getLearningPathStatus(path, progress) : null;
  const activeIslandStatus = status?.islands.find((island) => island.island.id === activeIslandId) ?? null;
  const activeIslandIndex = activeIslandStatus
    ? status?.islands.findIndex((island) => island.island.id === activeIslandStatus.island.id) ?? -1
    : -1;
  const islandDisplayTitles = ["Regeln", "Mittelspiel", "Endspiel"];
  const flatLessonStatuses = status?.islands.flatMap((island) => island.lessons) ?? [];
  const selectedLessonStatus = flatLessonStatuses.find((item) => item.lesson.id === activeLessonId) ?? null;
  const selectedLessonIndex = selectedLessonStatus
    ? flatLessonStatuses.findIndex((item) => item.lesson.id === selectedLessonStatus.lesson.id)
    : -1;
  const selectedNextLesson = flatLessonStatuses
    .slice(selectedLessonIndex + 1)
    .find((item) => item.unlocked && !item.completed)?.lesson ?? null;
  const isLocked = Boolean(lockedAt) || Boolean(
    skillLevel && progress.some((record) => (
      record.level_id === firstLevelBySkill[skillLevel] && record.completed_at
    )),
  );

  async function saveSkillLevel() {
    if (!pendingSkillLevel || savingLevel || !userId) return;
    setSavingLevel(true);
    setErrorMessage("");
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("set_my_learning_path_level", {
        p_skill_level: pendingSkillLevel,
      });
      if (error) throw error;
      const nextLockedAt = readLockedAt(data);
      setSkillLevel(pendingSkillLevel);
      setLockedAt(nextLockedAt);
      await loadProgress(pendingSkillLevel);
      setActiveLessonId("");
    } catch (error) {
      console.error("Die Lernstufe konnte nicht gespeichert werden:", error);
      setErrorMessage("Deine Lernstufe konnte nicht gespeichert werden. Bitte versuche es erneut.");
    } finally {
      setSavingLevel(false);
    }
  }

  async function recordAttempt(level: LearningSkillLevel, lessonId: string, solved: boolean, attemptId: string) {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("record_my_learning_path_attempt", {
      p_skill_level: level,
      p_level_id: lessonId,
      p_completed: solved,
      p_attempt_id: attemptId,
    });
    if (error) {
      console.error("Der Lernpfad-Versuch konnte nicht gespeichert werden:", error);
      return "Dein Versuch konnte nicht gespeichert werden. Prüfe deine Verbindung und versuche es erneut.";
    }

    try {
      await loadProgress(level);
      const nextLockedAt = readLockedAt(data);
      if (nextLockedAt) setLockedAt(nextLockedAt);
    } catch (loadError) {
      console.error("Gespeicherter Lernfortschritt konnte nicht aktualisiert werden:", loadError);
      return "Dein Ergebnis wurde gespeichert, aber die Anzeige konnte nicht aktualisiert werden. Lade den Lernpfad neu.";
    }
    return null;
  }

  function selectLesson(lessonId: string) {
    const containingIsland = status?.islands.find((island) =>
      island.lessons.some((item) => item.lesson.id === lessonId),
    );
    if (containingIsland) setActiveIslandId(containingIsland.island.id);
    setActiveLessonId(lessonId);
    window.history.replaceState(null, "", `#${lessonId}`);
  }

  function closeIslandWindow() {
    setActiveIslandId("");
    setActiveLessonId("");
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }

  if (loading) {
    return <p role="status" className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-neutral-300">Deine Lernwelt wird geladen …</p>;
  }

  if (!userId) {
    return (
      <section className="rounded-3xl border border-[#d4af37]/25 bg-[#111315] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e7c95c]">Deine Lernwelt</p>
        <h2 className="mt-2 text-2xl font-bold text-white">Dein eigener Weg durch ChessCage</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-300">Melde dich an, damit wir deine Spielstärke, freigeschalteten Level und Ergebnisse dauerhaft deinem Account zuordnen können.</p>
        <Link href="/login" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#d4af37] px-4 py-2.5 text-sm font-bold text-[#101113] transition hover:bg-[#e7c95c]">Anmelden und starten →</Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300/25 bg-rose-300/[0.06] p-4 text-sm text-rose-100">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setRetry((value) => value + 1)} className="font-semibold underline underline-offset-4">Erneut laden</button>
        </div>
      )}

      {!skillLevel ? (
        <section className="rounded-3xl border border-[#d4af37]/25 bg-[#111315] p-5 shadow-xl shadow-black/20 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e7c95c]">Dein Lernpfad beginnt hier</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Welche Stufe passt zu dir?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-400">Die drei Inseln und ihre Aufgaben richten sich nach deiner Wahl. Du kannst sie bis zum Abschluss des ersten Levels noch ändern.</p>
          <fieldset className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <legend className="sr-only">Lernstufe auswählen</legend>
            {LEARNING_SKILL_LEVELS.map((level) => (
              <label key={level} className={`island-hover-lift flex min-h-20 cursor-pointer items-start gap-3 rounded-2xl border p-3 ${pendingSkillLevel === level ? "border-[#d4af37]/60 bg-[#d4af37]/[0.08]" : "border-white/10 bg-black/20 hover:border-white/20"}`}>
                <input type="radio" name="learning-skill-level" value={level} checked={pendingSkillLevel === level} onChange={() => setPendingSkillLevel(level)} className="mt-1 accent-[#d4af37]" />
                <span><strong className="text-sm text-white">{LEARNING_SKILL_LEVEL_LABELS[level]}</strong><span className="mt-1 block text-xs leading-5 text-neutral-400">{skillLevelDescriptions[level]}</span></span>
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={() => void saveSkillLevel()} disabled={!pendingSkillLevel || savingLevel} className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#d4af37] px-5 py-2.5 text-sm font-bold text-[#101113] transition hover:bg-[#e7c95c] disabled:cursor-not-allowed disabled:opacity-50">
            {savingLevel ? "Lernpfad wird vorbereitet …" : "Meine Inselwelt öffnen →"}
          </button>
        </section>
      ) : (
        <>
          {!isLocked && (
            <section className="rounded-2xl border border-white/[0.08] bg-[#111315] p-4 sm:flex sm:items-end sm:justify-between sm:gap-6">
              <div className="min-w-0 flex-1">
                <label htmlFor="learning-level" className="text-xs font-semibold uppercase tracking-[0.15em] text-[#e7c95c]">Deine Spielstärke</label>
                <select id="learning-level" value={pendingSkillLevel ?? skillLevel} onChange={(event) => {
                  if (isLearningSkillLevel(event.target.value)) setPendingSkillLevel(event.target.value);
                }} className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white sm:max-w-sm">
                  {LEARNING_SKILL_LEVELS.map((level) => <option key={level} value={level}>{LEARNING_SKILL_LEVEL_LABELS[level]}</option>)}
                </select>
                <p className="mt-2 text-xs text-neutral-500">Bis zum Abschluss deines ersten Levels änderbar. Fortschritt pro Stufe bleibt erhalten.</p>
              </div>
              {pendingSkillLevel !== skillLevel && (
                <button type="button" onClick={() => void saveSkillLevel()} disabled={savingLevel} className="mt-3 min-h-11 shrink-0 rounded-xl border border-[#d4af37]/40 px-4 py-2 text-sm font-semibold text-[#f1d978] transition hover:bg-[#d4af37]/10 disabled:opacity-50 sm:mt-0">
                  {savingLevel ? "Wird gespeichert …" : "Stufe übernehmen"}
                </button>
              )}
            </section>
          )}
          {isLocked && (
            <p className="rounded-xl border border-emerald-300/20 bg-emerald-300/[0.05] px-4 py-3 text-sm text-emerald-100/80">
              Deine Stufe ist nach dem ersten Levelabschluss festgelegt. Alle Trainingsbereiche bleiben unabhängig davon erreichbar.
            </p>
          )}

          {path && status && (
            <section className="learning-island-map overflow-hidden rounded-[2rem] border border-sky-100/25 shadow-[0_26px_90px_rgba(0,0,0,0.42)]" aria-label="Dein Lernpfad auf drei Inseln">
              <header className="relative z-10 flex flex-wrap items-start justify-between gap-3 p-4 text-white sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-50/85">Dein Lernpfad · {LEARNING_SKILL_LEVEL_LABELS[skillLevel]}</p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Die Insel-Lernwelt</h2>
                  <p className="mt-1 max-w-md text-sm text-white/85">{path.tagline}</p>
                </div>
                <div className="rounded-xl border border-white/25 bg-sky-950/25 px-3 py-2 text-right shadow-lg backdrop-blur-sm">
                  <p className="text-sm font-bold">{status.completedLessons}/{status.totalLessons} Level</p>
                  <p className="text-xs text-white/75">{status.progressPercent}% geschafft</p>
                </div>
              </header>

              <div className="learning-island-map__sea relative">
                <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="learning-island-map__route">
                  <path d="M25 79 C38 76 57 73 72 56 C83 43 67 31 39 20" />
                </svg>
                {status.islands.map((islandStatus, islandIndex) => {
                  const isDestination = islandIndex === 2;
                  const label = islandDisplayTitles[islandIndex] ?? islandStatus.island.title;
                  const locked = isDestination && !islandStatus.unlocked;
                  const islandPosition = `learning-island-node--${islandIndex + 1}`;
                  return (
                    <button
                      key={islandStatus.island.id}
                      type="button"
                      disabled={locked}
                      aria-label={isDestination ? `Zielinsel, ${locked ? "gesperrt" : "freigeschaltet"}` : `${label}, ${islandStatus.completed ? "abgeschlossen" : "Insel öffnen"}`}
                      onClick={() => {
                        setActiveIslandId(islandStatus.island.id);
                        setActiveLessonId("");
                      }}
                      className={`learning-island-node ${islandPosition} ${isDestination ? "learning-island-node--destination" : ""} ${locked ? "is-locked" : ""}`}
                    >
                      <span className={`learning-island-art ${isDestination ? "learning-island-art--grey" : ""}`} aria-hidden="true">
                        <span className="learning-island-art__shore" />
                        {isDestination ? (
                          <span className="learning-island-art__lock">
                            <svg viewBox="0 0 24 24" fill="none">
                              <rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" />
                              <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                              <circle cx="12" cy="15" r="1.5" fill="#334155" />
                              <path d="M12 16v2" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                          </span>
                        ) : (
                          <>
                            <span className="learning-island-art__green" />
                            <svg className="learning-island-art__palm" viewBox="0 0 80 110">
                              <path d="M40 104c3-24 2-43-3-63l9-3c7 21 5 41 2 66Z" fill="#8b552f" />
                              <path d="M43 67 39 45" stroke="#d7a15d" strokeWidth="3" />
                              <path d="M39 43C15 31 4 19 5 11c14 8 27 16 37 29C26 20 24 7 28 1c10 12 15 24 16 40C46 19 56 7 64 6c-3 15-9 26-18 37 17-14 28-17 34-13-10 11-22 17-37 18 18 0 29 5 34 13-16-3-27-7-39-15-12 9-22 14-35 16 7-10 19-16 36-19Z" fill="#4d8c47" />
                              <path d="M39 43C15 31 4 19 5 11c14 8 27 16 37 29C26 20 24 7 28 1c10 12 15 24 16 40C46 19 56 7 64 6c-3 15-9 26-18 37 17-14 28-17 34-13-10 11-22 17-37 18 18 0 29 5 34 13-16-3-27-7-39-15-12 9-22 14-35 16 7-10 19-16 36-19Z" fill="none" stroke="#9bcf57" strokeWidth="2" opacity=".8" />
                            </svg>
                            <span className="learning-island-art__rock learning-island-art__rock--left" />
                            <span className="learning-island-art__rock learning-island-art__rock--right" />
                          </>
                        )}
                        {!isDestination && <span className="learning-island-art__label">{label}</span>}
                      </span>
                      {!isDestination && (
                        <span className="learning-island-node__progress">
                          {islandStatus.completed ? "✓ Insel abgeschlossen" : `${islandStatus.lessons.filter((lesson) => lesson.completed).length}/3 Level`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {path && status && activeIslandStatus && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6">
              <button type="button" aria-label="Fenster schließen" onClick={closeIslandWindow} className="absolute inset-0 cursor-default" />
              <section role="dialog" aria-modal="true" aria-labelledby="learning-island-dialog-title" className="relative z-10 max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-sky-200/20 bg-[#10191f] p-4 text-white shadow-2xl sm:p-6">
                <button type="button" aria-label="Fenster schließen" onClick={closeIslandWindow} className="absolute right-3 top-3 z-20 rounded-lg px-3 py-1 text-2xl text-slate-300 transition hover:bg-white/10 hover:text-white">×</button>
                {selectedLessonStatus ? (
                  <>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 pr-10">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-300">{islandDisplayTitles[activeIslandIndex] ?? activeIslandStatus.island.title}</p>
                        <h2 id="learning-island-dialog-title" className="mt-1 text-xl font-bold sm:text-2xl">{selectedLessonStatus.lesson.title}</h2>
                      </div>
                      <button type="button" onClick={() => {
                        setActiveLessonId("");
                        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
                      }} className="min-h-10 rounded-xl border border-white/15 px-3 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/10">Zur Inselübersicht</button>
                    </div>
                    <LearningPathExercise
                      key={`${skillLevel}-${selectedLessonStatus.lesson.id}`}
                      lesson={selectedLessonStatus.lesson}
                      skillLevel={skillLevel}
                      completed={selectedLessonStatus.completed}
                      attempts={progress.find((record) => record.level_id === selectedLessonStatus.lesson.id)?.attempts ?? 0}
                      nextLesson={selectedNextLesson}
                      onRecordAttempt={(solved, attemptId) => recordAttempt(skillLevel, selectedLessonStatus.lesson.id, solved, attemptId)}
                      onSelectLesson={selectLesson}
                    />
                  </>
                ) : (
                  <>
                    <p className="pr-10 text-xs font-bold uppercase tracking-[0.16em] text-sky-300">Deine Insel · {LEARNING_SKILL_LEVEL_LABELS[skillLevel]}</p>
                    <h2 id="learning-island-dialog-title" className="mt-1 text-2xl font-extrabold sm:text-3xl">{islandDisplayTitles[activeIslandIndex] ?? activeIslandStatus.island.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{activeIslandStatus.island.description}</p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      {activeIslandStatus.lessons.map((lessonStatus, lessonIndex) => (
                        <button
                          key={lessonStatus.lesson.id}
                          type="button"
                          disabled={!lessonStatus.unlocked}
                          aria-label={`${lessonStatus.lesson.title}, ${lessonStatus.completed ? "abgeschlossen" : lessonStatus.unlocked ? "öffnen" : "gesperrt"}`}
                          onClick={() => selectLesson(lessonStatus.lesson.id)}
                          className="min-h-28 rounded-2xl border border-sky-100/15 bg-sky-950/40 p-4 text-left transition hover:border-sky-200/45 hover:bg-sky-900/45 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-200/15 font-extrabold text-sky-100">{lessonStatus.completed ? "✓" : String(lessonIndex + 1)}</span>
                          <span className="mt-3 block text-sm font-bold">{lessonStatus.lesson.title}</span>
                          <span className="mt-1 block text-xs text-slate-400">{lessonStatus.completed ? "Abgeschlossen" : lessonStatus.unlocked ? "Lektion öffnen →" : "Noch gesperrt"}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
