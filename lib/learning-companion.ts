export type LearningCompanionKind = "boy" | "girl";

export type LearningCompanion = {
  kind: LearningCompanionKind;
  name: string;
};

export const LEARNING_COMPANION_KEY = "chesscage-learning-companion-v1";

export const defaultLearningCompanion: LearningCompanion = {
  kind: "boy",
  name: "Max",
};

export function readLearningCompanion(): LearningCompanion {
  if (typeof window === "undefined") return defaultLearningCompanion;
  try {
    const saved = JSON.parse(window.localStorage.getItem(LEARNING_COMPANION_KEY) ?? "");
    if (
      saved &&
      (saved.kind === "boy" || saved.kind === "girl") &&
      typeof saved.name === "string"
    ) {
      return {
        kind: saved.kind,
        name: saved.name.trim().slice(0, 24) || (saved.kind === "girl" ? "Lina" : "Max"),
      };
    }
  } catch {
    // The companion falls back to a local default.
  }
  return defaultLearningCompanion;
}

export function writeLearningCompanion(companion: LearningCompanion) {
  if (typeof window === "undefined") return;
  const normalized = {
    kind: companion.kind,
    name: companion.name.trim().slice(0, 24) || (companion.kind === "girl" ? "Lina" : "Max"),
  };
  window.localStorage.setItem(LEARNING_COMPANION_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent("learning-companion-updated", { detail: normalized }));
}
