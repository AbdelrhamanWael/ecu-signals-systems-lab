import React, { useState } from "react";

export default function SvgPlot({
  data,
  xKey,
  yKey,
  title,
  xLabel,
  yLabel,
  color = "#2563EB",
  height = 210,
  zeroLine = true,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="instrument-panel p-4 text-xs mono-readout text-[#475569]">
        No signal data
      </div>
    );
  }

  const width = 560;
  const pad = { top: 20, right: 18, bottom: 30, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xs = data.map((d) => d[xKey]);
  const ys = data.map((d) => d[yKey]);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);

  if (zeroLine) {
    yMin = Math.min(yMin, 0);
    yMax = Math.max(yMax, 0);
  }
  if (Math.abs(yMax - yMin) < 1e-9) {
    yMin -= 1;
    yMax += 1;
  }

  const mapX = (x) =>
    pad.left + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const mapY = (y) =>
    pad.top + plotH - ((y - yMin) / (yMax - yMin || 1)) * plotH;

  const points = data
    .map((d, i) => `${i === 0 ? "M" : "L"}${mapX(d[xKey]).toFixed(2)},${mapY(d[yKey]).toFixed(2)}`)
    .join(" ");

  const yZero = mapY(0);
  const yTicks = [yMin, (yMin + yMax) / 2, yMax];
  const xTicks = [xMin, (xMin + xMax) / 2, xMax];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clamped = Math.max(pad.left, Math.min(width - pad.right, relX));
    const ratio = (clamped - pad.left) / plotW;
    const idx = Math.round(ratio * (data.length - 1));
    setHoverIdx(Math.max(0, Math.min(data.length - 1, idx)));
  };

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="instrument-panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#1E293B]">
          {title}
        </span>
        <span className="text-[11px] mono-readout px-2 py-0.5 rounded bg-[#E9EFF8] text-[#1E293B]">
          {hovered
            ? `${xLabel}=${hovered[xKey]} · ${yLabel}=${hovered[yKey]}`
            : `Range [${yMin.toFixed(2)}, ${yMax.toFixed(2)}]`}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {yTicks.map((yt, idx) => {
          const py = mapY(yt);
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={py}
                y2={py}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
              <text
                x={pad.left - 6}
                y={py + 3}
                textAnchor="end"
                className="fill-[#475569] text-[10px]"
                style={{ fontFamily: "Fira Code, monospace" }}
              >
                {yt.toFixed(1)}
              </text>
            </g>
          );
        })}

        {xTicks.map((xt, idx) => {
          const px = mapX(xt);
          return (
            <g key={idx}>
              <line
                x1={px}
                x2={px}
                y1={pad.top}
                y2={height - pad.bottom}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
              <text
                x={px}
                y={height - 8}
                textAnchor="middle"
                className="fill-[#475569] text-[10px]"
                style={{ fontFamily: "Fira Code, monospace" }}
              >
                {xt.toFixed(2)}
              </text>
            </g>
          );
        })}

        {zeroLine && yZero >= pad.top && yZero <= height - pad.bottom && (
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={yZero}
            y2={yZero}
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={plotH}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1"
        />

        <path d={points} fill="none" stroke={color} strokeWidth="2.25" />

        {hovered && (
          <g>
            <line
              x1={mapX(hovered[xKey])}
              x2={mapX(hovered[xKey])}
              y1={pad.top}
              y2={height - pad.bottom}
              stroke="#EA580C"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <circle
              cx={mapX(hovered[xKey])}
              cy={mapY(hovered[yKey])}
              r="4"
              fill="#EA580C"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </g>
        )}

        <text
          x={width - pad.right}
          y={height - 8}
          textAnchor="end"
          className="fill-[#1E293B] text-[10px] font-semibold"
          style={{ fontFamily: "Fira Code, monospace" }}
        >
          {xLabel}
        </text>
        <text
          x={pad.left + 4}
          y={pad.top + 10}
          textAnchor="start"
          className="fill-[#1E293B] text-[10px] font-semibold"
          style={{ fontFamily: "Fira Code, monospace" }}
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}
