'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

// One line at a time (orders or payments), on its own axis. The tooltip still lists every series for
// the hovered day. Drawn in pixels (measured width) so labels never stretch.
const HEIGHT = 272;
const PAD = { top: 16, right: 16, bottom: 30, left: 52 };

// A round step between grid lines (1, 2, 2.5 or 5 times a power of ten); the axis is four steps tall
const niceStep = (raw) => {
  if (raw <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].find((s) => s * power >= raw) * power;
};

// Monotone curve: smooth, but never dips below a zero day or overshoots a peak
const monotonePath = (pts) => {
  if (pts.length < 2) return '';
  const n = pts.length;
  const dx = [], slope = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    slope.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }
  const tangent = [slope[0]];
  for (let i = 1; i < n - 1; i++) tangent.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2);
  tangent.push(slope[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) { tangent[i] = 0; tangent[i + 1] = 0; continue; }
    const a = tangent[i] / slope[i], b = tangent[i + 1] / slope[i];
    const h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); tangent[i] = t * a * slope[i]; tangent[i + 1] = t * b * slope[i]; }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const third = dx[i] / 3;
    d += ` C${pts[i][0] + third},${pts[i][1] + tangent[i] * third} ${pts[i + 1][0] - third},${pts[i + 1][1] - tangent[i + 1] * third} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
};

/**
 * days:   [{ date: Date, ...values }], oldest first, today last
 * series: [{ key, label, color, whole: bool, axis: v => text, full: v => text }]
 * active: the key of the series to draw
 */
export default function SalesTrendChart({ days, series, active }) {
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const s = series.find((x) => x.key === active) || series[0];
  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const base = PAD.top + plotH;
  const last = days.length - 1;
  const xOf = (i) => PAD.left + (last > 0 ? (i / last) * plotW : plotW / 2);

  let step = niceStep(Math.max(...days.map((d) => d[s.key]), 0) / 4);
  if (s.whole) step = Math.max(1, Math.ceil(step)); // whole orders only
  const top = step * 4;
  const yOf = (v) => base - (v / top) * plotH;

  const { line, area, pts } = useMemo(() => {
    const p = days.map((d, i) => [xOf(i), yOf(d[s.key])]);
    const path = monotonePath(p);
    return { pts: p, line: path, area: p.length > 1 ? `${path} L${p[last][0]},${base} L${p[0][0]},${base} Z` : '' };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, s.key, width, top]);

  const every = days.length <= 10 ? 1 : Math.ceil(days.length / 6);
  const short = (date) => date.toLocaleDateString('en-GB', days.length <= 10 ? { weekday: 'short', day: 'numeric' } : { day: 'numeric', month: 'short' });
  const showDots = days.length <= 14;

  const onMove = (e) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setHover(Math.min(Math.max(Math.round(((x - PAD.left) / plotW) * last), 0), last));
  };

  const day = hover !== null ? days[hover] : null;
  const hx = hover !== null ? xOf(hover) : 0;
  const tipOnLeft = hx > width - 200;

  return (
    <div ref={boxRef} className="relative w-full select-none" style={{ height: HEIGHT }}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="img" aria-label={`${s.label} per day, last ${days.length} days`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} className="block">
          <defs>
            <linearGradient id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.16" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((g) => (
            <g key={g}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={yOf(step * g)} y2={yOf(step * g)} stroke={g === 0 ? '#e2e8f0' : '#f1f5f9'} />
              <text x={PAD.left - 10} y={yOf(step * g) + 4} fontSize="11" fill="#94a3b8" textAnchor="end">{s.axis(step * g)}</text>
            </g>
          ))}

          {/* Keyed so the line draws itself again when the measure or the range changes */}
          <g key={`${s.key}-${days.length}`}>
            <path d={area} fill={`url(#fill-${s.key})`} className="animate-[trendFade_700ms_ease-out_both]" />
            <path d={line} fill="none" stroke={s.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="animate-[trendDraw_900ms_ease-out_both]" />
            {showDots && pts.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="4" fill={s.color} stroke="#fff" strokeWidth="2" className="animate-[trendFade_400ms_ease-out_both]" style={{ animationDelay: `${500 + i * 40}ms` }} />
            ))}
          </g>

          {days.map((d, i) => (i % every === 0 || i === last) && (i === last || last - i >= every / 2) ? (
            <text key={i} x={xOf(i)} y={HEIGHT - 6} fontSize="11" fill={i === last ? '#475569' : '#94a3b8'} fontWeight={i === last ? 600 : 400} textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}>
              {i === last ? 'Today' : short(d.date)}
            </text>
          ) : null)}

          {day && (
            <g pointerEvents="none">
              <line x1={hx} x2={hx} y1={PAD.top} y2={base} stroke="#94a3b8" strokeDasharray="3 3" />
              <circle cx={hx} cy={yOf(day[s.key])} r="5" fill={s.color} stroke="#fff" strokeWidth="2" />
            </g>
          )}
          <rect x={PAD.left - 8} y={0} width={plotW + 16} height={base} fill="transparent" />
        </svg>
      )}

      {day && (
        <div
          className="pointer-events-none absolute z-10 min-w-[170px] rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-lg"
          style={{ top: PAD.top, left: tipOnLeft ? hx - 12 : hx + 12, transform: tipOnLeft ? 'translateX(-100%)' : 'none' }}
        >
          <p className="mb-1.5 font-semibold text-slate-700">{day.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
          {series.map((x) => (
            <p key={x.key} className={`flex items-center justify-between gap-4 ${x.key === s.key ? 'text-slate-700' : 'text-slate-400'}`}>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: x.color }} />{x.label}</span>
              <span className={`font-semibold ${x.key === s.key ? 'text-slate-900' : 'text-slate-500'}`}>{x.full(day[x.key])}</span>
            </p>
          ))}
        </div>
      )}

      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>{series.map((x) => x.label).join(' and ')} per day</caption>
        <thead><tr><th>Day</th>{series.map((x) => <th key={x.key}>{x.label}</th>)}</tr></thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date.toISOString()}><td>{d.date.toDateString()}</td>{series.map((x) => <td key={x.key}>{x.full(d[x.key])}</td>)}</tr>
          ))}
        </tbody>
      </table>

      <style>{`
        @keyframes trendDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes trendFade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}
