"use client";

export function LearningPathHomeCard() {
  return (
    <div
      role="presentation"
      aria-label="Vorschau des Lernpfads"
      className="learning-path-preview dashboard-enter relative mb-7 h-[7.5rem] overflow-hidden rounded-2xl border border-[#d4af37]/25 bg-[linear-gradient(135deg,#171817,#0e1011_58%,#17130b)] shadow-[0_18px_50px_rgba(0,0,0,.26)] sm:h-[9.5rem]"
    >
      <p className="absolute left-4 top-3 z-10 text-[9px] font-bold uppercase tracking-[0.18em] text-[#d7bd64] sm:left-5 sm:top-4">
        Dein Lernpfad
      </p>

      <div className="learning-preview-world" aria-hidden="true">
        <span className="learning-preview-route" />
        <span className="learning-preview-main learning-preview-main--left">
          <span />
        </span>
        <span className="learning-preview-main learning-preview-main--right">
          <span />
        </span>
        <span className="learning-preview-small learning-preview-small--one" />
        <span className="learning-preview-small learning-preview-small--two" />
        <span className="learning-preview-small learning-preview-small--three" />
        <span className="learning-preview-character">
          <span className="learning-preview-character__head" />
          <span className="learning-preview-character__body" />
        </span>
        <span className="learning-preview-flag">
          <span />
        </span>
      </div>
    </div>
  );
}
