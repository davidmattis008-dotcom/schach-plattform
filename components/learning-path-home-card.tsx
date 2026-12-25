"use client";

function PreviewPalm() {
  return (
    <svg className="learning-preview-palm" viewBox="0 0 48 64" aria-hidden="true">
      <path d="M20 63c1-13 4-23 4-32 0-5-1-9-3-13l5-1c3 6 3 11 2 16-1 10-4 20-2 30Z" fill="#95613d" />
      <path d="M23 51c1-12 4-22 4-31" fill="none" stroke="#d29a62" strokeWidth="1.5" opacity=".7" />
      <path d="M23 21C14 11 5 9 1 12c8 0 15 4 22 12Z" fill="#5b8d42" />
      <path d="M24 20C15 6 8 3 4 5c8 2 14 8 21 17Z" fill="#7da94b" />
      <path d="M24 19C21 7 17 2 13 1c5 6 8 12 10 20Z" fill="#91b755" />
      <path d="M25 19C29 6 35 2 39 3c-7 4-11 10-13 18Z" fill="#83ad4b" />
      <path d="M26 21C36 10 44 10 47 13c-8 0-14 4-21 11Z" fill="#5b8d42" />
      <path d="M23 20C12 17 5 19 2 23c8-3 14-2 22 1Z" fill="#6f9d45" />
      <path d="M26 20C37 17 44 20 46 24c-8-3-14-2-21 0Z" fill="#719d43" />
      <path d="M24 21 3 12m21 8L6 5m18 14L14 2m11 17L38 4m-12 17 19-8m-20 8 20 3" fill="none" stroke="#b4cd70" strokeWidth=".7" opacity=".65" />
    </svg>
  );
}

function PreviewTreasure() {
  return (
    <svg className="learning-preview-treasure" viewBox="0 0 64 48" aria-hidden="true">
      <defs>
        <linearGradient id="learning-treasure-wood" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#b9783c" />
          <stop offset=".5" stopColor="#754326" />
          <stop offset="1" stopColor="#4f2d20" />
        </linearGradient>
        <linearGradient id="learning-treasure-gold" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff0a3" />
          <stop offset=".45" stopColor="#e6b842" />
          <stop offset="1" stopColor="#996422" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="43" rx="25" ry="4" fill="#403024" opacity=".38" />
      <circle cx="17" cy="16" r="7" fill="url(#learning-treasure-gold)" stroke="#9a6c25" strokeWidth="1.5" />
      <circle cx="29" cy="12" r="8" fill="url(#learning-treasure-gold)" stroke="#9a6c25" strokeWidth="1.5" />
      <circle cx="43" cy="16" r="7" fill="url(#learning-treasure-gold)" stroke="#9a6c25" strokeWidth="1.5" />
      <path d="M9 21v-6c0-7 9-11 23-11s23 4 23 11v6Z" fill="url(#learning-treasure-wood)" stroke="#f1c85c" strokeWidth="2" />
      <path d="M9 21h46l-4 20H13Z" fill="url(#learning-treasure-wood)" stroke="#f1c85c" strokeWidth="2" />
      <path d="M16 24v15m11-15v16m11-16v16m10-16v15" stroke="#43261b" strokeWidth="1.5" opacity=".72" />
      <path d="M18 21v20m12-20v20m13-20v20" stroke="url(#learning-treasure-gold)" strokeWidth="3" />
      <path d="M11 21h42" stroke="#ffe895" strokeWidth="2" />
      <path d="M15 9c9-7 25-7 34 0" fill="none" stroke="#d99a52" strokeWidth="1.2" opacity=".8" />
      <rect x="27" y="23" width="10" height="12" rx="2" fill="url(#learning-treasure-gold)" stroke="#875b23" strokeWidth="1.2" />
      <circle cx="32" cy="27" r="1.6" fill="#55341d" />
      <path d="M32 28v3" stroke="#55341d" strokeWidth="1.5" />
    </svg>
  );
}

export function LearningPathHomeCard() {
  return (
    <div
      role="presentation"
      aria-label="Vorschau des Lernpfads"
      className="learning-path-preview relative mb-7 h-[8.5rem] overflow-hidden rounded-2xl border border-sky-100/20 shadow-[0_18px_50px_rgba(0,0,0,.26)] sm:h-[10rem]"
    >
      <p className="absolute left-1/2 top-2 z-10 -translate-x-1/2 text-xs font-bold uppercase tracking-[0.18em] text-white sm:top-3 sm:text-sm">
        DEIN LERNPFAD
      </p>

      <div className="learning-preview-world" aria-hidden="true">
        <svg className="learning-preview-map-lines" viewBox="0 0 1000 100" preserveAspectRatio="none">
          <g className="learning-preview-waves">
            <path d="M-20 22C55 5 104 9 170 24s98 18 164 0 107-17 171 0 98 18 165 0 104-15 170 2 104 18 180-2" />
            <path d="M-10 84c65-16 104-14 166 1s106 18 169 0 105-17 169 0 105 18 168 0 106-16 171 1 103 17 177-1" />
            <path d="M244 12c35-9 64-8 94 1m250 4c34-9 65-8 94 1m-77 65c30-7 57-6 83 2" className="learning-preview-wind" />
          </g>
          <path className="learning-preview-route-path" d="M82 61c52-1 108-31 168-36 54-4 77 19 119 27 43 8 74 6 123 3 46-3 66-22 117-20 49 2 68 14 113 9 51-6 72 11 114 9 22 0 45-2 80-1" />
        </svg>
        <span className="learning-preview-main learning-preview-main--left">
          <span className="learning-preview-grass" />
          <PreviewPalm />
          <span className="learning-preview-label"><strong>1</strong><small>Regeln</small></span>
        </span>
        <span className="learning-preview-main learning-preview-main--right">
          <span className="learning-preview-grass" />
          <PreviewPalm />
          <span className="learning-preview-label"><strong>2</strong><small>Mittelspiel</small></span>
          <PreviewTreasure />
        </span>
        <span className="learning-preview-small learning-preview-small--one" />
        <span className="learning-preview-small learning-preview-small--two">
          <span className="learning-preview-flag"><span /></span>
          <span className="learning-preview-character">
            <span className="learning-preview-character__head" />
            <span className="learning-preview-character__body" />
            <span className="learning-preview-character__arm learning-preview-character__arm--left" />
            <span className="learning-preview-character__arm learning-preview-character__arm--right" />
            <span className="learning-preview-character__legs" />
          </span>
        </span>
        <span className="learning-preview-small learning-preview-small--three" />
      </div>
    </div>
  );
}
