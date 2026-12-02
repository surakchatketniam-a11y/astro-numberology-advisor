import React from 'react';

/**
 * มาสคอต "แมวดาว" (Starry Cat) — Flat Vector SVG ที่วาดเองทั้งหมด
 * รองรับ 5 ท่าทางตาม DESIGN.md + แอนิเมชันมีชีวิต (กระพริบตา กระดิกหู แกว่งหาง ลูกแก้วเรืองแสง และกรอกตาตามเมาส์):
 * - 'idle' (ปกติ)
 * - 'thinking' (กำลังคิด/คำนวณ)
 * - 'happy' (ดีใจ/ผลออก/ถูกเกาคาง)
 * - 'empty' (ถือป้าย/หน้าว่าง)
 * - 'confused' (สงสัย/error)
 */
export default function StarryCatMascot({
  mood = 'idle',
  className = 'w-32 h-32',
  title = 'มาสคอตแมวดาว',
  lookX = 0, // -1 .. 1 สำหรับกรอกตาตามเมาส์
  lookY = 0, // -1 .. 1
  animated = true,
  isHopping = false,
}) {
  const pupilDx = Math.max(-1, Math.min(1, lookX)) * 3.2;
  const pupilDy = Math.max(-1, Math.min(1, lookY)) * 2.4;
  const headTilt = Math.max(-1, Math.min(1, lookX)) * 4;

  return (
    <svg
      viewBox="0 0 200 200"
      className={`${className} ${isHopping ? 'cat-hop-active' : ''}`}
      role="img"
      aria-label={title}
    >
      {/* Soft ambient glow behind mascot */}
      <circle cx="100" cy="106" r="74" fill="#2A3585" fillOpacity="0.55" />
      <circle cx="100" cy="106" r="56" fill="#3B2A7A" fillOpacity="0.45" />

      {/* Sparkle lines around mascot */}
      <g
        stroke="#FFC000"
        strokeWidth="3.5"
        strokeLinecap="round"
        className={animated ? 'anim-twinkle' : ''}
      >
        <path d="M32 48 L32 60 M26 54 L38 54" />
        <path d="M168 42 L168 56 M161 49 L175 49" />
        <path d="M174 128 L174 136 M170 132 L178 132" />
        <circle cx="30" cy="136" r="3" fill="#FFC000" stroke="none" />
        <circle cx="152" cy="30" r="2.5" fill="#FF8A80" stroke="none" />
      </g>

      {/* Cat Tail curving on right (wagging gently) */}
      <path
        className={animated ? 'cat-tail' : ''}
        d="M142 146 C168 144, 174 116, 158 104 C150 98, 144 106, 150 114 C158 122, 150 134, 138 136"
        fill="#3B489E"
        stroke="#0B1030"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Cat Body */}
      <ellipse
        cx="100"
        cy="148"
        rx="44"
        ry="34"
        fill="#3B489E"
        stroke="#0B1030"
        strokeWidth="5"
      />

      {/* Belly Patch */}
      <ellipse cx="100" cy="154" rx="24" ry="20" fill="#5A69C8" />

      {/* Yellow Star Collar */}
      <path
        d="M66 130 Q100 144 134 130"
        fill="none"
        stroke="#FF8A80"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <polygon
        points="100,130 103.5,137.5 111.5,138.5 105.5,144 107,152 100,148 93,152 94.5,144 88.5,138.5 96.5,137.5"
        fill="#FFC000"
        stroke="#0B1030"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Head Group (tilts subtly toward cursor) */}
      <g
        style={{
          transformOrigin: '100px 106px',
          transform: `rotate(${headTilt}deg)`,
          transition: 'transform 0.2s ease-out',
        }}
      >
        {/* Left Ear (twitching) */}
        <g className={animated ? 'cat-ear-l' : ''}>
          <path
            d="M54 84 L46 42 L84 62 Z"
            fill="#3B489E"
            stroke="#0B1030"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M58 76 L53 52 L75 64 Z" fill="#FF8A80" />
        </g>

        {/* Right Ear (twitching) */}
        <g className={animated ? 'cat-ear-r' : ''}>
          <path
            d="M146 84 L154 42 L116 62 Z"
            fill="#3B489E"
            stroke="#0B1030"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M142 76 L147 52 L125 64 Z" fill="#FF8A80" />
        </g>

        {/* Cat Head */}
        <ellipse
          cx="100"
          cy="94"
          rx="52"
          ry="44"
          fill="#4A58B5"
          stroke="#0B1030"
          strokeWidth="5"
        />

        {/* Forehead Crescent Moon Mark */}
        <path
          d="M104 60 A10 10 0 1 0 104 78 A7.5 7.5 0 1 1 104 60 Z"
          fill="#FFC000"
        />

        {/* Rosy Cheeks */}
        <ellipse
          cx="67"
          cy="105"
          rx={mood === 'happy' ? '11' : '9'}
          ry={mood === 'happy' ? '6.5' : '5.5'}
          fill="#FF8A80"
          fillOpacity={mood === 'happy' ? '0.88' : '0.65'}
        />
        <ellipse
          cx="133"
          cy="105"
          rx={mood === 'happy' ? '11' : '9'}
          ry={mood === 'happy' ? '6.5' : '5.5'}
          fill="#FF8A80"
          fillOpacity={mood === 'happy' ? '0.88' : '0.65'}
        />

        {/* Whiskers */}
        <g stroke="#B4BCE8" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
          <line x1="42" y1="96" x2="56" y2="98" />
          <line x1="40" y1="106" x2="55" y2="105" />
          <line x1="158" y1="96" x2="144" y2="98" />
          <line x1="160" y1="106" x2="145" y2="105" />
        </g>

        {/* Eyes & Mouth by Mood */}
        {mood === 'happy' && (
          <>
            <path
              d="M72 95 Q80 84 88 95"
              fill="none"
              stroke="#F4F6FF"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M112 95 Q120 84 128 95"
              fill="none"
              stroke="#F4F6FF"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M90 107 Q100 119 110 107"
              fill="none"
              stroke="#F4F6FF"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === 'thinking' && (
          <>
            <g className={animated ? 'cat-eyes-blink' : ''}>
              <circle cx="80" cy="92" r="7" fill="#0B1030" />
              <circle cx="82" cy="89" r="2.5" fill="#FFC000" />
              <circle cx="120" cy="92" r="7" fill="#0B1030" />
              <circle cx="122" cy="89" r="2.5" fill="#FFC000" />
            </g>
            <line
              x1="94"
              y1="110"
              x2="106"
              y2="110"
              stroke="#F4F6FF"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="154" cy="68" r="3.5" fill="#FFC000" />
            <circle cx="164" cy="56" r="5" fill="#FFC000" />
          </>
        )}

        {mood === 'confused' && (
          <>
            <g className={animated ? 'cat-eyes-blink' : ''}>
              <circle cx="80" cy="94" r="6.5" fill="#0B1030" />
              <circle cx="78" cy="92" r="2.2" fill="#FFFFFF" />
              <circle cx="120" cy="94" r="8" fill="#0B1030" />
              <circle cx="122" cy="91" r="2.6" fill="#FFFFFF" />
            </g>
            <path
              d="M93 111 Q100 105 107 111"
              fill="none"
              stroke="#F4F6FF"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <text x="152" y="72" fill="#FFC000" fontSize="22" fontWeight="700">
              ?
            </text>
          </>
        )}

        {(mood === 'idle' || mood === 'empty') && (
          <>
            <g className={animated ? 'cat-eyes-blink' : ''}>
              {/* Left Eye */}
              <circle cx="80" cy="94" r="7.8" fill="#0B1030" />
              <circle
                cx={77.5 + pupilDx}
                cy={91 + pupilDy}
                r="2.8"
                fill="#FFFFFF"
              />
              <circle
                cx={82.5 + pupilDx * 0.6}
                cy={96.5 + pupilDy * 0.6}
                r="1.5"
                fill="#FFC000"
              />

              {/* Right Eye */}
              <circle cx="120" cy="94" r="7.8" fill="#0B1030" />
              <circle
                cx={117.5 + pupilDx}
                cy={91 + pupilDy}
                r="2.8"
                fill="#FFFFFF"
              />
              <circle
                cx={122.5 + pupilDx * 0.6}
                cy={96.5 + pupilDy * 0.6}
                r="1.5"
                fill="#FFC000"
              />
            </g>

            {/* Cute Cat W Mouth */}
            <path
              d="M92 108 Q96 113 100 108 Q104 113 108 108"
              fill="none"
              stroke="#F4F6FF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Tiny Pink Nose */}
        <polygon points="96,102 104,102 100,106" fill="#FF8A80" />
      </g>

      {/* Paws */}
      <ellipse
        cx="72"
        cy={mood === 'happy' ? '164' : '168'}
        rx="13"
        ry="9"
        fill="#4A58B5"
        stroke="#0B1030"
        strokeWidth="4"
      />
      <ellipse
        cx="128"
        cy={mood === 'happy' ? '164' : '168'}
        rx="13"
        ry="9"
        fill="#4A58B5"
        stroke="#0B1030"
        strokeWidth="4"
      />

      {/* Glowing Crystal Ball / Star Orb held in front */}
      {mood === 'empty' ? (
        <g>
          <rect
            x="70"
            y="146"
            width="60"
            height="34"
            rx="10"
            fill="#1D2766"
            stroke="#FFC000"
            strokeWidth="3"
          />
          <line
            x1="82"
            y1="159"
            x2="118"
            y2="159"
            stroke="#B4BCE8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="88"
            y1="168"
            x2="112"
            y2="168"
            stroke="#FFC000"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g className={animated ? 'cat-orb' : ''}>
          <circle
            cx="100"
            cy="166"
            r="19"
            fill="#A78BFA"
            fillOpacity="0.25"
          />
          <circle
            cx="100"
            cy="166"
            r="16"
            fill="#A78BFA"
            fillOpacity="0.92"
            stroke="#0B1030"
            strokeWidth="3.5"
          />
          <circle cx="95" cy="161" r="4" fill="#FFFFFF" fillOpacity="0.75" />
          <circle cx="105" cy="171" r="2" fill="#FFC000" />
        </g>
      )}
    </svg>
  );
}
