import React, { useId, useState } from 'react';
import { formatCompact } from '../../services/mockData';
import { NamedValue } from '../../services/mockData';

// ───────────────────────── Area / Line Chart ─────────────────────────

export interface LineSeriesDef {
  key: string;
  label: string;
  color: string;
  values: number[];
}

export const AreaLineChart: React.FC<{
  labels: string[];
  series: LineSeriesDef[];
  height?: number;
}> = ({ labels, series, height = 220 }) => {
  const uid = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 680;
  const h = height;
  const padL = 44;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const allValues = series.flatMap((s) => s.values);
  const maxVal = Math.max(10, ...allValues);
  const minVal = Math.min(0, ...allValues);
  const span = Math.max(1, maxVal - minVal);
  const count = Math.max(2, labels.length);

  const xAt = (i: number) => padL + (i / (count - 1)) * plotW;
  const yAt = (v: number) => padT + (1 - (v - minVal) / span) * plotH;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = Math.max(1, Math.ceil(labels.length / 6));

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full overflow-visible">
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`grad-${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.32" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.02" />
            </linearGradient>
          ))}
        </defs>

        {gridTicks.map((t) => {
          const y = padT + t * plotH;
          const val = maxVal - t * span;
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-600 text-[10px] font-medium dark:fill-slate-400">
                {formatCompact(val)}
              </text>
            </g>
          );
        })}

        {series.map((s) => {
          if (s.values.length === 0) return null;
          const pts = s.values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ');
          const areaPts = `${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} ${pts} ${xAt(s.values.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)}`;
          return (
            <g key={s.key}>
              <polygon points={areaPts} fill={`url(#grad-${uid}-${s.key})`} />
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="2.4"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={pts}
              />
            </g>
          );
        })}

        {labels.map((lbl, i) => {
          if (i % labelStep !== 0 && i !== labels.length - 1) return null;
          return (
            <text key={i} x={xAt(i)} y={h - 6} textAnchor="middle" className="fill-slate-600 text-[10px] font-medium dark:fill-slate-400">
              {lbl}
            </text>
          );
        })}

        {hoverIdx !== null && (
          <g>
            <line
              x1={xAt(hoverIdx)}
              y1={padT}
              x2={xAt(hoverIdx)}
              y2={padT + plotH}
              className="stroke-indigo-400/70"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            {series.map((s) => {
              const v = s.values[hoverIdx];
              if (v === undefined) return null;
              return (
                <circle
                  key={s.key}
                  cx={xAt(hoverIdx)}
                  cy={yAt(v)}
                  r="4.5"
                  fill={s.color}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              );
            })}
          </g>
        )}

        {/* Interactive hit columns */}
        {labels.map((_, i) => {
          const colW = plotW / count;
          return (
            <rect
              key={i}
              x={xAt(i) - colW / 2}
              y={padT}
              width={colW}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          );
        })}
      </svg>

      {/* Legend & hover readout */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
            </span>
          ))}
        </div>
        {hoverIdx !== null && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-900/5 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <span>{labels[hoverIdx]}</span>
            {series.map((s) => (
              <span key={s.key} style={{ color: s.color }}>
                {s.label}: {formatCompact(s.values[hoverIdx] ?? 0)}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ───────────────────────── Donut Chart ─────────────────────────

const DONUT_PALETTE = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#0EA5E9', '#94A3B8'];

export const DonutChart: React.FC<{
  items: NamedValue[];
  centerLabel?: string;
  centerValue?: string;
  colors?: string[];
}> = ({ items, centerLabel, centerValue, colors = DONUT_PALETTE }) => {
  const total = Math.max(1, items.reduce((s, i) => s + i.value, 0));
  const r = 52;
  const c = 2 * Math.PI * r;
  const segments = items.reduce<{ name: string; len: number; offset: number; color: string }[]>(
    (list, item, idx) => {
      const prev = list[list.length - 1];
      const start = prev ? prev.offset + prev.len : 0;
      const len = (item.value / total) * c;
      list.push({ name: item.name, len, offset: start, color: colors[idx % colors.length] });
      return list;
    },
    [],
  );

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" strokeWidth="18" className="stroke-slate-200/70 dark:stroke-slate-800" />
          {segments.map((seg) => (
            <circle
              key={seg.name}
              cx="70"
              cy="70"
              r={r}
              fill="none"
              strokeWidth="18"
              stroke={seg.color}
              strokeDasharray={`${seg.len} ${c - seg.len}`}
              strokeDashoffset={-seg.offset}
            />
          ))}
        </svg>
        {(centerLabel || centerValue) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {centerValue && (
              <span className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                {centerValue}
              </span>
            )}
            {centerLabel && (
              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{centerLabel}</span>
            )}
          </div>
        )}
      </div>

      <div className="w-full flex-1 space-y-2">
        {items.map((item, idx) => (
          <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: colors[idx % colors.length] }}
              />
              <span className="font-bold text-slate-700 dark:text-slate-200">{item.name}</span>
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white" dir="ltr">
              {item.value.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ───────────────────────── Horizontal Bars ─────────────────────────

export const HorizontalBars: React.FC<{ items: NamedValue[]; color?: string }> = ({
  items,
  color = '#6366F1',
}) => {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-2.5">
      {items.map((item) => (
        <div key={item.name}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-200">{item.name}</span>
            <span className="font-extrabold text-slate-900 dark:text-white" dir="ltr">
              {item.value.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(item.value / max) * 100}%`, backgroundColor: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

// ───────────────────────── Best Time Heatmap ─────────────────────────

const DAYS_AR = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
const SLOTS_AR = ['12ص', '3ص', '6ص', '9ص', '12م', '3م', '6م', '9م'];

export const BestTimeHeatmap: React.FC<{ matrix: number[][] }> = ({ matrix }) => (
  <div className="overflow-x-auto">
    <div className="min-w-[420px]">
      <div className="mb-1.5 grid grid-cols-[64px_repeat(8,1fr)] gap-1 text-center text-[10px] font-bold text-slate-600 dark:text-slate-400">
        <span />
        {SLOTS_AR.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <div className="space-y-1">
        {matrix.map((row, d) => (
          <div key={d} className="grid grid-cols-[64px_repeat(8,1fr)] items-center gap-1">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{DAYS_AR[d]}</span>
            {row.map((val, s) => (
              <div
                key={s}
                title={`${DAYS_AR[d]} ${SLOTS_AR[s]} — تفاعل ${Math.round(val * 100)}%`}
                className="h-6 rounded-md ring-1 ring-inset ring-indigo-500/10 transition dark:ring-white/5"
                style={{
                  backgroundColor: `rgba(99, 102, 241, ${(0.12 + val * 0.85).toFixed(2)})`,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const MiniSparkline: React.FC<{ values: number[]; color?: string }> = ({
  values,
  color = '#10B981',
}) => {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const pts = values
    .map((v, i) => `${((i / (values.length - 1)) * 88).toFixed(1)},${(26 - ((v - min) / span) * 22).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox="0 0 88 28" className="h-7 w-22 shrink-0" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
};
