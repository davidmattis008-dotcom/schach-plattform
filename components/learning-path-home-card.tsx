"use client";

export function LearningPathHomeCard() {
  return (
    <div
      role="presentation"
      aria-label="Vorschau des Lernpfads"
      className="learning-path-preview dashboard-enter relative mb-7 h-[8.5rem] overflow-hidden rounded-2xl border border-sky-100/20 shadow-[0_18px_50px_rgba(0,0,0,.26)] sm:h-[10rem]"
    >
      <p className="absolute left-1/2 top-2 z-10 -translate-x-1/2 rounded-full border border-[#d4af37]/50 bg-[#102d40]/90 px-4 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#f4d993] sm:top-3">
        Dein Lernpfad
      </p>

      <div className="learning-preview-world" aria-hidden="true">
        <span className="learning-preview-route" />
        <span className="learning-preview-main learning-preview-main--left">
          <span className="learning-preview-grass" />
          <span className="learning-preview-palm" />
          <span className="learning-preview-sign"><strong>1</strong><small>Regeln</small></span>
        </span>
        <span className="learning-preview-main learning-preview-main--right">
          <span className="learning-preview-grass" />
          <span className="learning-preview-palm" />
          <span className="learning-preview-sign"><strong>2</strong><small>Mittelspiel</small></span>
        </span>
        <span className="learning-preview-small learning-preview-small--one" />
        <span className="learning-preview-small learning-preview-small--two" />
        <span className="learning-preview-small learning-preview-small--three" />
        <span className="learning-preview-character">
          <span className="learning-preview-character__head" />
          <span className="learning-preview-character__body" />
          <span className="learning-preview-character__legs" />
        </span>
        <span className="learning-preview-flag">
          <span />
        </span>
      </div>
    </div>
  );
}
