import { useState } from 'react';

const DEFAULT_PALETTE = [
  { fill: '#20402C', side: '#12261A' }, // Forest Green
  { fill: '#FA5E1D', side: '#B33B0A' }, // Flame Orange
  { fill: '#3A6B4C', side: '#23422E' }, // Mid Pine
  { fill: '#FF8A55', side: '#C25320' }, // Soft Orange
  { fill: '#8B856D', side: '#5E5947' }, // Warm Sage
  { fill: '#D0CCB7', side: '#948F79' }, // Light Sage
];

/**
 * Interactive 3D extruded tilted Pie / Donut Chart (pure vector SVG, crisp at any DPI)
 */
export function PieChart3D({
  data = [],
  centerValue = '',
  centerLabel = '',
  size = 220,
  depth = 20,
  donut = true,
  formatValue = (v) => String(v),
}) {
  const [hovered, setHovered] = useState(null);

  const safeData = data.filter((d) => Number(d.value) > 0);
  const total = safeData.reduce((s, d) => s + Number(d.value), 0) || 1;

  const cx = 140;
  const cy = 96;
  const rx = 104;
  const ry = 54;
  const irx = donut ? 48 : 0;
  const iry = donut ? 25 : 0;

  // Build slice geometry
  let startAngle = -Math.PI / 2;
  const slices = safeData.map((d, idx) => {
    const val = Number(d.value);
    const angle = (val / total) * Math.PI * 2;
    const endAngle = startAngle + angle;
    const mid = startAngle + angle / 2;
    const palette = d.color
      ? { fill: d.color, side: d.sideColor || '#162C1E' }
      : DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length];

    const slice = {
      ...d,
      idx,
      val,
      pct: Math.round((val / total) * 100),
      startAngle,
      endAngle,
      mid,
      fill: palette.fill,
      side: palette.side,
    };
    startAngle = endAngle;
    return slice;
  });

  const pt = (a, radX, radY, yOffset = 0) => [
    cx + Math.cos(a) * radX,
    cy + yOffset + Math.sin(a) * radY,
  ];

  const makeTopPath = (s) => {
    const large = s.endAngle - s.startAngle > Math.PI ? 1 : 0;
    const [x1, y1] = pt(s.startAngle, rx, ry);
    const [x2, y2] = pt(s.endAngle, rx, ry);
    if (!donut) {
      return `M ${cx} ${cy} L ${x1} ${y1} A ${rx} ${ry} 0 ${large} 1 ${x2} ${y2} Z`;
    }
    const [ix1, iy1] = pt(s.endAngle, irx, iry);
    const [ix2, iy2] = pt(s.startAngle, irx, iry);
    return `M ${x1} ${y1} A ${rx} ${ry} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${irx} ${iry} 0 ${large} 0 ${ix2} ${iy2} Z`;
  };

  const makeOuterWall = (s) => {
    // Only draw visible front rim (angle in [0, Math.PI])
    const aStart = Math.max(s.startAngle, 0);
    const aEnd = Math.min(s.endAngle, Math.PI);
    if (aEnd <= aStart) return null;
    const [x1, y1] = pt(aStart, rx, ry);
    const [x2, y2] = pt(aEnd, rx, ry);
    const large = aEnd - aStart > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${rx} ${ry} 0 ${large} 1 ${x2} ${y2} L ${x2} ${y2 + depth} A ${rx} ${ry} 0 ${large} 0 ${x1} ${y1 + depth} Z`;
  };

  const makeInnerWall = (s) => {
    if (!donut) return null;
    // Inner hole back-facing visible rim lies roughly in [-Math.PI, 0]
    const normStart = s.startAngle;
    const normEnd = s.endAngle;
    const segs = [];
    const clamp = (lo, hi) => {
      const a0 = Math.max(normStart, lo);
      const a1 = Math.min(normEnd, hi);
      if (a1 > a0) segs.push([a0, a1]);
    };
    clamp(-Math.PI, 0);
    clamp(Math.PI, Math.PI * 2);
    return segs.map(([a0, a1]) => {
      const [x1, y1] = pt(a0, irx, iry);
      const [x2, y2] = pt(a1, irx, iry);
      const large = a1 - a0 > Math.PI ? 1 : 0;
      return `M ${x1} ${y1} A ${irx} ${iry} 0 ${large} 1 ${x2} ${y2} L ${x2} ${y2 + depth} A ${irx} ${iry} 0 ${large} 0 ${x1} ${y1 + depth} Z`;
    });
  };

  const active = hovered !== null ? slices[hovered] : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: Math.round(size * 0.78) }}>
        <svg viewBox="0 0 280 205" className="w-full h-full overflow-visible" role="img" aria-label="3D Pie Chart">
          {/* Ground ambient shadow */}
          <ellipse cx={cx} cy={cy + depth + 24} rx={rx + 6} ry={ry * 0.78} fill="#20402C" opacity="0.10" />

          {/* Side walls for slices (drawn behind/under top caps) */}
          {slices.map((s) => {
            const innerWalls = makeInnerWall(s) || [];
            const lift = hovered === s.idx ? -7 : 0;
            return (
              <g
                key={`wall-${s.idx}`}
                transform={`translate(0, ${lift})`}
                className="transition-transform duration-200"
              >
                {innerWalls.map((dPath, k) => (
                  <path key={k} d={dPath} fill={s.side} opacity="0.88" />
                ))}
              </g>
            );
          })}

          {slices.map((s) => {
            const wall = makeOuterWall(s);
            if (!wall) return null;
            const lift = hovered === s.idx ? -7 : 0;
            return (
              <path
                key={`outer-${s.idx}`}
                d={wall}
                fill={s.side}
                transform={`translate(0, ${lift})`}
                className="transition-transform duration-200 cursor-pointer"
                onMouseEnter={() => setHovered(s.idx)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}

          {/* Top 3D faces */}
          {slices.map((s) => {
            const lift = hovered === s.idx ? -7 : 0;
            return (
              <path
                key={`top-${s.idx}`}
                d={makeTopPath(s)}
                fill={s.fill}
                stroke="#FEF6E4"
                strokeWidth="1.8"
                transform={`translate(0, ${lift})`}
                className="transition-transform duration-200 cursor-pointer"
                onMouseEnter={() => setHovered(s.idx)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}

          {/* Center readout for donut */}
          {donut && (
            <g pointerEvents="none">
              <text
                x={cx}
                y={cy - 2}
                textAnchor="middle"
                fill="#16261B"
                fontFamily="Geist Mono, monospace"
                fontSize="20"
                fontWeight="700"
              >
                {active ? `${active.pct}%` : centerValue}
              </text>
              <text
                x={cx}
                y={cy + 14}
                textAnchor="middle"
                fill="#47554B"
                fontFamily="Geist, sans-serif"
                fontSize="10.5"
                fontWeight="600"
              >
                {active ? active.label : centerLabel}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Compact interactive legend */}
      <div className="flex flex-col gap-2 w-full min-w-0">
        {slices.map((s) => {
          const isAct = hovered === s.idx;
          return (
            <button
              key={s.idx}
              type="button"
              onMouseEnter={() => setHovered(s.idx)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(s.idx)}
              onBlur={() => setHovered(null)}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm border text-left transition-all ${
                isAct
                  ? 'bg-brand-cream border-brand-orange translate-x-1'
                  : 'bg-brand-cream-soft/60 border-transparent hover:border-light-outline-variant'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-sm shrink-0 shadow-sm"
                  style={{ backgroundColor: s.fill, boxShadow: `0 2px 0 ${s.side}` }}
                />
                <span className="text-label-md text-brand-forest truncate">{s.label}</span>
              </span>
              <span className="font-mono text-mono-sm font-semibold text-light-on-surface-variant tabular-nums shrink-0">
                {formatValue(s.val)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Interactive 3D extruded isometric Bar Chart
 */
export function BarChart3D({
  data = [],
  height = 210,
  formatValue = (v) => String(v),
}) {
  const [hovered, setHovered] = useState(null);
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value || 0)));

  const viewW = 460;
  const viewH = 230;
  const baseY = 186;
  const chartH = 132;
  const count = Math.max(1, data.length);
  const slotW = (viewW - 48) / count;
  const barW = Math.min(44, slotW * 0.56);
  const dx = 11;
  const dy = 8;

  return (
    <div className="w-full" style={{ minHeight: height }}>
      <svg viewBox={`0 0 ${viewW} ${viewH}`} className="w-full h-auto overflow-visible" role="img" aria-label="3D Bar Chart">
        {/* Subtle horizontal grid planes */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const y = baseY - t * chartH;
          return (
            <line
              key={i}
              x1="20"
              x2={viewW - 14}
              y1={y}
              y2={y}
              stroke="#D0CCB7"
              strokeWidth={t === 0 ? '1.6' : '1'}
              strokeDasharray={t === 0 ? undefined : '4 5'}
              opacity={t === 0 ? '0.9' : '0.55'}
            />
          );
        })}

        {data.map((d, idx) => {
          const val = Number(d.value || 0);
          const h = Math.max(8, (val / maxVal) * chartH);
          const x = 32 + idx * slotW + (slotW - barW) / 2;
          const y = baseY - h;
          const isOrange = idx % 2 === 1;
          const front = d.color || (isOrange ? '#FA5E1D' : '#20402C');
          const top = d.topColor || (isOrange ? '#FF8752' : '#356648');
          const side = d.sideColor || (isOrange ? '#B83D0B' : '#13261A');
          const active = hovered === idx;

          return (
            <g
              key={idx}
              transform={`translate(0, ${active ? -6 : 0})`}
              className="transition-transform duration-200 cursor-pointer"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Base shadow */}
              <polygon
                points={`${x + 4},${baseY + 2} ${x + barW + dx + 2},${baseY + 2} ${x + barW + dx + 6},${baseY + 8} ${x + 8},${baseY + 8}`}
                fill="#20402C"
                opacity="0.09"
              />
              {/* Front face */}
              <rect x={x} y={y} width={barW} height={h} fill={front} rx="2" />
              {/* Right shaded 3D face */}
              <polygon
                points={`${x + barW},${y} ${x + barW + dx},${y - dy} ${x + barW + dx},${baseY - dy} ${x + barW},${baseY}`}
                fill={side}
              />
              {/* Top 3D diamond face */}
              <polygon
                points={`${x},${y} ${x + dx},${y - dy} ${x + barW + dx},${y - dy} ${x + barW},${y}`}
                fill={top}
              />
              {/* Value label above bar */}
              <text
                x={x + barW / 2 + dx / 2}
                y={y - dy - 8}
                textAnchor="middle"
                fill={active ? '#FA5E1D' : '#16261B'}
                fontFamily="Geist Mono, monospace"
                fontSize={active ? '12' : '10.5'}
                fontWeight="700"
              >
                {formatValue(val)}
              </text>
              {/* Category label below */}
              <text
                x={x + barW / 2}
                y={baseY + 22}
                textAnchor="middle"
                fill={active ? '#20402C' : '#47554B'}
                fontFamily="Geist, sans-serif"
                fontSize="11"
                fontWeight="600"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Compact 3D tactile KPI / metric card
 */
export function Card3D({ children, variant = 'light', className = '' }) {
  const variantClass =
    variant === 'forest'
      ? 'card-3d-forest text-brand-cream'
      : variant === 'orange'
        ? 'card-3d-orange text-white'
        : 'card-3d text-light-on-surface';

  return <div className={`rounded-lg ${variantClass} ${className}`}>{children}</div>;
}

/**
 * Sleek 2-segment proportional bar (for Marketing Mgmt vs Ad Budget & Registration CA vs Govt Fee)
 */
export function SplitBarMini({
  leftLabel,
  leftValue,
  leftColor = '#20402C',
  rightLabel,
  rightValue,
  rightColor = '#FA5E1D',
  rightText,
}) {
  const l = Math.max(0, Number(leftValue || 0));
  const r = Math.max(0, Number(rightValue || 0));
  const sum = l + r || 1;
  const lPct = r > 0 ? Math.round((l / sum) * 100) : 100;
  const rPct = r > 0 ? 100 - lPct : 0;

  return (
    <div className="rounded-sm bg-brand-cream/80 border border-light-outline-variant/80 p-2.5 flex flex-col gap-1.5">
      <div className="h-2.5 w-full rounded-full overflow-hidden bg-brand-sage/40 flex">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${lPct}%`, backgroundColor: leftColor }}
        />
        {rPct > 0 && (
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${rPct}%`, backgroundColor: rightColor }}
          />
        )}
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
        <span className="inline-flex items-center gap-1 text-brand-forest">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: leftColor }} />
          {leftLabel}
        </span>
        <span className="inline-flex items-center gap-1 text-brand-orange-dark text-right">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: rightColor }} />
          {rightText || rightLabel}
        </span>
      </div>
    </div>
  );
}
