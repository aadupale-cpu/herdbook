import React from 'react';
import { formatDate } from '../data/herdModel.js';

/**
 * Minimalist Y2K corporate SVG weight progression chart (strict 4-color tokens).
 */
export function WeightChart({ weights = [] }) {
  const sorted = [...weights].sort((a, b) => String(a.date).localeCompare(String(b.date)));

  if (sorted.length === 0) {
    return (
      <div className="hb-panel-inset rounded-[3px] p-6 text-center text-xs text-secondary font-mono">
        NO WEIGHT RECORDS LOGGED
      </div>
    );
  }

  const width = 560;
  const height = 190;
  const padL = 46;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = sorted.map((w) => Number(w.kg) || 0);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(maxV - minV, 5);
  const yMin = Math.max(0, Math.floor(minV - span * 0.15));
  const yMax = Math.ceil(maxV + span * 0.15);
  const yRange = Math.max(yMax - yMin, 1);

  const pts = sorted.map((w, idx) => {
    const x =
      sorted.length === 1
        ? padL + plotW / 2
        : padL + (idx / (sorted.length - 1)) * plotW;
    const y = padT + plotH - ((Number(w.kg) - yMin) / yRange) * plotH;
    return { x, y, ...w };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    pts.length > 1
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const gridTicks = [0, 0.5, 1].map((t) => ({
    y: padT + plotH * (1 - t),
    label: Math.round(yMin + yRange * t),
  }));

  return (
    <div className="hb-panel-inset rounded-[3px] p-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Animal weight history trend"
      >
        {gridTicks.map((gt, idx) => (
          <g key={idx}>
            <line
              x1={padL}
              y1={gt.y}
              x2={width - padR}
              y2={gt.y}
              stroke="#64748B"
              strokeOpacity="0.28"
              strokeDasharray="3 3"
            />
            <text
              x={padL - 8}
              y={gt.y + 3.5}
              textAnchor="end"
              fill="#64748B"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              {gt.label}kg
            </text>
          </g>
        ))}

        {areaPath && <path d={areaPath} fill="#16324F" fillOpacity="0.09" />}
        {pts.length > 1 && (
          <path d={linePath} fill="none" stroke="#16324F" strokeWidth="2.2" />
        )}

        {pts.map((p, idx) => (
          <g key={p.id || idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4.2"
              fill={idx === pts.length - 1 ? '#D97706' : '#FFFFFF'}
              stroke="#16324F"
              strokeWidth="2"
            />
            <text
              x={p.x}
              y={p.y - 9}
              textAnchor="middle"
              fill="#16324F"
              fontSize="10"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {p.kg}
            </text>
            <text
              x={p.x}
              y={height - 10}
              textAnchor="middle"
              fill="#64748B"
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              {formatDate(p.date).slice(0, 6)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
