import React from 'react';
import { BALANCE_DIMENSIONS } from '../utils/numerology';

function getPolygonPoints(scores, cx, cy, radius) {
  return BALANCE_DIMENSIONS.map((dim, idx) => {
    const angle = (-90 + idx * 72) * (Math.PI / 180);
    const ratio = (scores[dim.key] || 0) / 100;
    const x = cx + Math.cos(angle) * radius * ratio;
    const y = cy + Math.sin(angle) * radius * ratio;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

function getRingPoints(levelRatio, cx, cy, radius) {
  return BALANCE_DIMENSIONS.map((_, idx) => {
    const angle = (-90 + idx * 72) * (Math.PI / 180);
    const x = cx + Math.cos(angle) * radius * levelRatio;
    const y = cy + Math.sin(angle) * radius * levelRatio;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

export default function NumerologyBalanceChart({
  primary,
  secondary = null,
  primaryLabel = 'ตัวเลือก A',
  secondaryLabel = 'ตัวเลือก B',
}) {
  if (!primary) return null;

  const size = 280;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const radius = 92;

  return (
    <div className="lambo-panel p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <p className="font-display-latin text-[11px] text-spark tracking-[0.225px]">
            5-DIMENSION ENERGY BALANCE
          </p>
          <h3 className="text-base sm:text-lg font-medium text-ink mt-0.5">
            {secondary ? 'กราฟเปรียบเทียบสมดุลพลังงาน 5 ด้าน (A vs B)' : 'กราฟสมดุลพลังงาน 5 ด้าน'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 bg-spark inline-block" />
            <span className="text-ink font-medium">
              {secondary ? `${primaryLabel} (${primary.overall}/100)` : `สมดุลเฉลี่ย ${primary.overall}/100`}
            </span>
          </div>
          {secondary && (
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 bg-[#29ABE2] inline-block" />
              <span className="text-[var(--violet)] font-medium">
                {secondaryLabel} ({secondary.overall}/100)
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Sharp Pentagon Radar SVG */}
        <div className="md:col-span-5 flex justify-center bg-[var(--sky-0)]/75 border border-[var(--line-soft)] p-3">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[270px] h-auto"
            role="img"
            aria-label="กราฟสมดุลพลังงาน 5 ด้าน"
          >
            {/* Grid Rings */}
            {[0.25, 0.5, 0.75, 1].map((lvl) => (
              <polygon
                key={lvl}
                points={getRingPoints(lvl, cx, cy, radius)}
                fill="none"
                stroke={lvl === 1 ? 'var(--color-line-strong)' : 'var(--color-line-faint)'}
                strokeWidth="1"
              />
            ))}

            {/* Axis Lines */}
            {BALANCE_DIMENSIONS.map((dim, idx) => {
              const angle = (-90 + idx * 72) * (Math.PI / 180);
              const x2 = cx + Math.cos(angle) * radius;
              const y2 = cy + Math.sin(angle) * radius;
              return (
                <line
                  key={dim.key}
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  stroke="var(--color-line-faint)"
                  strokeWidth="1"
                />
              );
            })}

            {/* Secondary Polygon (B) */}
            {secondary && (
              <polygon
                points={getPolygonPoints(secondary.scores, cx, cy, radius)}
                fill="color-mix(in srgb, var(--color-azure) 18%, transparent)"
                stroke="var(--color-azure)"
                strokeWidth="2"
              />
            )}

            {/* Primary Polygon (A) */}
            <polygon
              points={getPolygonPoints(primary.scores, cx, cy, radius)}
              fill="color-mix(in srgb, var(--color-spark) 20%, transparent)"
              stroke="var(--color-spark)"
              strokeWidth="2"
            />

            {/* Primary Vertices */}
            {BALANCE_DIMENSIONS.map((dim, idx) => {
              const angle = (-90 + idx * 72) * (Math.PI / 180);
              const r = radius * ((primary.scores[dim.key] || 0) / 100);
              const x = cx + Math.cos(angle) * r;
              const y = cy + Math.sin(angle) * r;
              return <rect key={dim.key} x={x - 3} y={y - 3} width="6" height="6" fill="var(--color-spark)" />;
            })}

            {/* Axis Labels */}
            {BALANCE_DIMENSIONS.map((dim, idx) => {
              const angle = (-90 + idx * 72) * (Math.PI / 180);
              const labelR = radius + 24;
              const x = cx + Math.cos(angle) * labelR;
              const y = cy + Math.sin(angle) * labelR;
              return (
                <text
                  key={dim.key}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="var(--color-muted)"
                  fontSize="11"
                  fontFamily="Anuphan, Noto Sans Thai, sans-serif"
                >
                  {dim.shortLabel}
                </text>
              );
            })}
          </svg>
        </div>

        {/* Crisp Horizontal Progress Bars */}
        <div className="md:col-span-7 space-y-4">
          {BALANCE_DIMENSIONS.map((dim) => {
            const valA = primary.scores[dim.key];
            const valB = secondary ? secondary.scores[dim.key] : null;
            return (
              <div key={dim.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--ink)]">{dim.label}</span>
                  <div className="flex items-center gap-3 font-medium">
                    <span className="text-spark">{valA}</span>
                    {valB !== null && (
                      <>
                        <span className="text-[#494949]">/</span>
                        <span className="text-[var(--violet)]">{valB}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Primary Bar */}
                <div className="h-2 bg-[var(--sky-0)]/75 border border-[var(--line-soft)] overflow-hidden">
                  <div
                    className="h-full bg-spark"
                    style={{ width: `${valA}%` }}
                  />
                </div>

                {/* Secondary Bar (Compare Mode) */}
                {valB !== null && (
                  <div className="h-2 bg-[var(--sky-0)]/75 border border-[var(--line-soft)] overflow-hidden">
                    <div
                      className="h-full bg-azure"
                      style={{ width: `${valB}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
