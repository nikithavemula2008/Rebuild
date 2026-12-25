/**
 * Hero-only SVG illustrations:
 * 1) Dark golden silhouette college building with thin gold outlines matching Image 2
 * 2) Two-layer bushy trees flanking both sides
 * 3) Tilted gold/brass rocket with nose pointing up-right and flame strictly at tail
 */
export function HeroDecorations() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* College Building: Dark Golden Silhouette + Thin Gold Outlines */}
      <svg
        viewBox="0 0 920 175"
        className="absolute bottom-0 left-1/2 h-22 w-[360px] -translate-x-1/2 opacity-90 sm:h-28 sm:w-[540px] md:left-[52%] md:h-32 md:w-[760px]"
        style={{ filter: 'drop-shadow(0 0 18px rgba(255, 200, 61, 0.24))' }}
        fill="none"
      >
        <defs>
          <radialGradient id="campusBackGlow" cx="46%" cy="85%" r="55%">
            <stop offset="0%" stopColor="#ffc83d" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#c97a12" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#100C0B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="buildingBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2A190C" />
            <stop offset="100%" stopColor="#150C06" />
          </linearGradient>
        </defs>

        <ellipse cx="420" cy="145" rx="370" ry="52" fill="url(#campusBackGlow)" />

        <g className="animate-building-draw">
          <rect x="165" y="106" width="118" height="60" fill="url(#buildingBody)" stroke="#FFD54F" strokeOpacity="0.7" strokeWidth="1.2" />
          <path d="M 161 106 L 283 106" stroke="#FFE6A0" strokeOpacity="0.8" strokeWidth="1.4" />
          <rect x="557" y="106" width="118" height="60" fill="url(#buildingBody)" stroke="#FFD54F" strokeOpacity="0.7" strokeWidth="1.2" />
          <path d="M 557 106 L 679 106" stroke="#FFE6A0" strokeOpacity="0.8" strokeWidth="1.4" />

          <rect x="283" y="84" width="95" height="82" fill="url(#buildingBody)" stroke="#FFD54F" strokeOpacity="0.85" strokeWidth="1.3" />
          <path d="M 279 84 L 304 72 L 378 72 L 378 84 Z" fill="#1E120A" stroke="#FFE6A0" strokeOpacity="0.85" strokeWidth="1.3" />

          <rect x="462" y="84" width="95" height="82" fill="url(#buildingBody)" stroke="#FFD54F" strokeOpacity="0.85" strokeWidth="1.3" />
          <path d="M 462 72 L 536 72 L 561 84 L 462 84 Z" fill="#1E120A" stroke="#FFE6A0" strokeOpacity="0.85" strokeWidth="1.3" />

          <rect x="378" y="42" width="84" height="124" fill="url(#buildingBody)" stroke="#FFE6A0" strokeWidth="1.4" />
          <path d="M 373 42 L 420 14 L 467 42 Z" fill="#23140A" stroke="#FFE6A0" strokeWidth="1.4" />
          <line x1="420" y1="14" x2="420" y2="2" stroke="#fff1b8" strokeWidth="1.5" />
          <circle cx="420" cy="60" r="10.5" fill="#140C06" stroke="#FFE6A0" strokeWidth="1.3" />
          <line x1="420" y1="60" x2="420" y2="54" stroke="#FFD54F" strokeWidth="1.3" />
          <line x1="420" y1="60" x2="425" y2="60" stroke="#FFD54F" strokeWidth="1.2" />
          <path d="M 413 98 V 86 A 7 7 0 0 1 427 86 V 98 Z" fill="#FFD54F" fillOpacity="0.32" stroke="#FFE6A0" strokeWidth="1.2" />

          <rect x="386" y="108" width="68" height="58" fill="#1C1008" stroke="#FFE6A0" strokeWidth="1.4" />
          <path d="M 382 108 L 458 108" stroke="#fff1b8" strokeWidth="1.6" />
          <path d="M 402 166 V 134 A 18 18 0 0 1 438 134 V 166 Z" fill="#2B1A0D" stroke="#fff1b8" strokeWidth="1.5" />
          <path d="M 407 166 V 135 A 13 13 0 0 1 433 135 V 166" stroke="#FFD54F" strokeOpacity="0.6" strokeWidth="1" />
        </g>

        {[178, 198, 218, 238, 258, 570, 590, 610, 630, 650].map((wx, idx) => (
          <g key={`outer-w-${wx}`}>
            <path
              d={`M ${wx} 127 V 119 A 4.5 4.5 0 0 1 ${wx + 9} 119 V 127 Z`}
              fill="#FFD54F"
              stroke="#FFD54F"
              strokeWidth="0.9"
              className="animate-window-flicker"
              style={{ animationDelay: `${(idx % 5) * 0.65}s` }}
            />
            <path
              d={`M ${wx} 148 V 140 A 4.5 4.5 0 0 1 ${wx + 9} 140 V 148 Z`}
              fill="#FFD54F"
              stroke="#FFD54F"
              strokeWidth="0.9"
              className="animate-window-flicker"
              style={{ animationDelay: `${((idx + 2) % 5) * 0.7}s` }}
            />
          </g>
        ))}

        {[296, 320, 344, 476, 500, 524].map((wx, idx) => (
          <g key={`inner-w-${wx}`}>
            <path
              d={`M ${wx} 106 V 97 A 5 5 0 0 1 ${wx + 10} 97 V 106 Z`}
              fill="#FFD54F"
              stroke="#FFE6A0"
              strokeWidth="1"
              className="animate-window-flicker"
              style={{ animationDelay: `${(idx % 4) * 0.75}s` }}
            />
            <path
              d={`M ${wx} 128 V 119 A 5 5 0 0 1 ${wx + 10} 119 V 128 Z`}
              fill="#FFD54F"
              stroke="#FFE6A0"
              strokeWidth="1"
              className="animate-window-flicker"
              style={{ animationDelay: `${((idx + 1) % 4) * 0.8}s` }}
            />
            <path
              d={`M ${wx} 150 V 141 A 5 5 0 0 1 ${wx + 10} 141 V 150 Z`}
              fill="#FFD54F"
              stroke="#FFE6A0"
              strokeWidth="1"
              className="animate-window-flicker"
              style={{ animationDelay: `${((idx + 3) % 4) * 0.65}s` }}
            />
          </g>
        ))}

        <path d="M 20 166 L 900 166" stroke="#B98248" strokeOpacity="0.8" strokeWidth="1.5" />
      </svg>

      {/* Tilted Gold/Brass Rocket (Nose Up-Right, Flame Strictly at Tail Joining Trail) */}
      <div
        className="animate-rocket-float absolute bottom-16 left-[41%] hidden lg:block"
        style={{ filter: 'drop-shadow(0 0 12px rgba(255, 200, 61, 0.72))' }}
      >
        <svg viewBox="0 0 170 130" className="h-28 w-36">
          <defs>
            <linearGradient id="rocketTrailGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c97a12" stopOpacity="0" />
              <stop offset="45%" stopColor="#ffc83d" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#fff1b8" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          <path
            d="M 10 120 Q 64 90 105 42"
            fill="none"
            stroke="url(#rocketTrailGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="48" cy="96" r="1.8" fill="#fff1b8" opacity="0.75" />
          <circle cx="72" cy="76" r="1.4" fill="#ffc83d" opacity="0.85" />
          <circle cx="90" cy="56" r="2" fill="#fff1b8" opacity="0.9" />

          <g transform="translate(116, 12) rotate(42)">
            <g transform="translate(10, 32)">
              <g className="animate-flame-flicker">
                <path d="M -4.2 0 Q 0 18 0 23 Q 0 18 4.2 0 Z" fill="#ff8c1a" opacity="0.9" />
                <path d="M -2.2 0 Q 0 12 0 16 Q 0 12 2.2 0 Z" fill="#fff1b8" />
              </g>
            </g>
            <path d="M 4 21 L -2 31 L 5 28 Z" fill="#B98248" stroke="#FFD54F" strokeWidth="1" />
            <path d="M 16 21 L 22 31 L 15 28 Z" fill="#B98248" stroke="#FFD54F" strokeWidth="1" />
            <line x1="10" y1="22" x2="10" y2="31" stroke="#fff1b8" strokeWidth="1.4" />
            <rect x="6.5" y="29" width="7" height="3.5" rx="1" fill="#B98248" stroke="#FFD54F" strokeWidth="0.9" />
            <path
              d="M 10 0 C 16 7 17 18 15 29 L 5 29 C 3 18 4 7 10 0 Z"
              fill="#211713"
              stroke="#fff1b8"
              strokeWidth="1.5"
            />
            <path d="M 5.5 9 L 14.5 9" stroke="#FFD54F" strokeOpacity="0.65" strokeWidth="1" />
            <circle cx="10" cy="16" r="3.4" fill="#100D0E" stroke="#FFD54F" strokeWidth="1.3" />
            <circle cx="9" cy="15" r="1.1" fill="#fff1b8" />
          </g>
        </svg>
      </div>
    </div>
  )
}
