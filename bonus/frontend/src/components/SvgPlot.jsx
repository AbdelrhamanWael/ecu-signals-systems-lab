import React from "react";

export default function SvgPlot({
  data,
  xKey,
  yKey,
  title,
  xLabel,
  yLabel,
  color = "#E84A1B",
  height = 200,
  zeroLine = true,
}) {
  if (!data || data.length === 0) {
    return (
      <div className="instrument-panel p-4 text-xs mono-readout text-[#5C5F66]">
        No signal data
      </div>
    );
  }

  const width = 560;
  const pad = { top: 18, right: 16, bottom: 28, left: 46 };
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

  return (
    <div className="instrument-panel p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#141517]">
          {title}
        </span>
        <span className="text-[11px] mono-readout text-[#5C5F66]">
          [{yMin.toFixed(2)}, {yMax.toFixed(2)}]
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
        {/* Horizontal gridlines */}
        {yTicks.map((yt, idx) => {
          const py = mapY(yt);
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={py}
                y2={py}
                stroke="#E8E6DF"
                strokeWidth="1"
              />
              <text
                x={pad.left - 6}
                y={py + 3}
                textAnchor="end"
                className="fill-[#5C5F66] text-[10px]"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {yt.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Vertical gridlines */}
        {xTicks.map((xt, idx) => {
          const px = mapX(xt);
          return (
            <g key={idx}>
              <line
                x1={px}
                x2={px}
                y1={pad.top}
                y2={height - pad.bottom}
                stroke="#E8E6DF"
                strokeWidth="1"
              />
              <text
                x={px}
                y={height - 8}
                textAnchor="middle"
                className="fill-[#5C5F66] text-[10px]"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {xt.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Zero reference axis */}
        {zeroLine && yZero >= pad.top && yZero <= height - pad.bottom && (
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={yZero}
            y2={yZero}
            stroke="#B8B5AC"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {/* Frame */}
        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={plotH}
          fill="none"
          stroke="#D8D6CE"
          strokeWidth="1"
        />

        {/* Signal trace */}
        <path d={points} fill="none" stroke={color} strokeWidth="2" />

        {/* Axis labels */}
        <text
          x={width - pad.right}
          y={height - 8}
          textAnchor="end"
          className="fill-[#141517] text-[10px] font-semibold"
          style={{ fontFamily: "JetBrains Mono, monospace" }}
        >
          {xLabel}
        </text>
        <text
          x={pad.left + 4}
          y={pad.top + 10}
          textAnchor="start"
          className="fill-[#141517] text-[10px] font-semibold"
          style={{ fontFamily: "JetBrains Mono, monospace" }}
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}
