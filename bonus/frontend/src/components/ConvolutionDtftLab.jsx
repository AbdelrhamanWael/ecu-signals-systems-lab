import React, { useEffect, useState } from "react";
import { CheckCircle2, Play } from "lucide-react";
import { runLabQ1Q2 } from "../api";
import SvgPlot from "./SvgPlot";

function parseList(str) {
  return str
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n));
}

export default function ConvolutionDtftLab() {
  const [xStr, setXStr] = useState("1, 2, 3");
  const [hStr, setHStr] = useState("1, 2");
  const [wStr, setWStr] = useState("1, 0, -1");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const execute = async (ox = xStr, oh = hStr, ow = wStr) => {
    setError("");
    try {
      const res = await runLabQ1Q2({
        x: parseList(ox),
        h: parseList(oh),
        w: parseList(ow),
        omega_samples: 129,
      });
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPreset = (x, h, w) => {
    setXStr(x);
    setHStr(h);
    setWStr(w);
    execute(x, h, w);
  };

  return (
    <div className="space-y-4">
      <div className="instrument-panel p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1E293B]">
            Q1 & Q2 / Discrete Convolution, Cross-Correlation & DTFT
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset("1, 2, 3", "1, 2", "1, 0, -1")}
              className="px-2.5 py-1 rounded text-[11px] mono-readout border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] cursor-pointer"
            >
              Preset: Q1/Q2(d) [1,2,3] * [1,2]
            </button>
            <button
              type="button"
              onClick={() => applyPreset("1, 2, 1", "1, 2", "1, 0, -1")}
              className="px-2.5 py-1 rounded text-[11px] mono-readout border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] cursor-pointer"
            >
              Preset: Q2(c) x=[1,2,1]
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Input Signal x[n]
            </label>
            <input
              type="text"
              value={xStr}
              onChange={(e) => setXStr(e.target.value)}
              className="w-full px-3 py-2 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Impulse Response h[n]
            </label>
            <input
              type="text"
              value={hStr}
              onChange={(e) => setHStr(e.target.value)}
              className="w-full px-3 py-2 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              CNN Kernel w[n] (No Flip)
            </label>
            <input
              type="text"
              value={wStr}
              onChange={(e) => setWStr(e.target.value)}
              className="w-full px-3 py-2 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => execute()}
            className="flex items-center justify-center gap-2 py-2 px-4 rounded bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            Compute Signal
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded text-xs mono-readout bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
            {error}
          </div>
        )}
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="instrument-panel p-4 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#475569]">
                conv_full(x, h)
              </div>
              <div className="text-sm font-bold mono-readout text-[#1E293B]">
                [{data.conv_full.join(", ")}]
              </div>
              <div className="flex items-center gap-1.5 text-[11px] mono-readout text-[#0D9488]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {data.matches_numpy ? "Matches numpy.convolve" : "Mismatch"}
              </div>
            </div>

            <div className="instrument-panel p-4 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#475569]">
                cross_corr_valid(x, w)
              </div>
              <div className="text-sm font-bold mono-readout text-[#1E293B]">
                [{data.cross_corr_valid.join(", ")}]
              </div>
              <div className="text-[11px] mono-readout text-[#475569]">
                Valid length = {data.cross_corr_valid.length}
              </div>
            </div>

            <div className="instrument-panel p-4 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#475569]">
                Convolution Theorem (Ω = π/2)
              </div>
              <div className="text-sm font-bold mono-readout text-[#0D9488]">
                {data.verification.conv_theorem_pass ? "PASS (< 1e-9)" : "FAIL"}
              </div>
              <div className="text-[11px] mono-readout text-[#475569]">
                Len: {data.verification.actual_len} · Sum(y)={data.verification.sum_y} · Err={data.verification.conv_theorem_error.toExponential(2)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SvgPlot
              data={data.dtft_curve}
              xKey="omega"
              yKey="magnitude"
              title="DTFT Magnitude |X(Ω)| over [-π, π]"
              xLabel="Ω (rad)"
              yLabel="|X(Ω)|"
              color="#2563EB"
            />
            <SvgPlot
              data={data.dtft_curve}
              xKey="omega"
              yKey="phase_deg"
              title="DTFT Phase ∠X(Ω) (Degrees)"
              xLabel="Ω (rad)"
              yLabel="Phase (°)"
              color="#0D9488"
            />
          </div>
        </>
      )}
    </div>
  );
}
