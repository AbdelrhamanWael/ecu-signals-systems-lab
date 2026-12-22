import React, { useEffect, useState } from "react";
import { runLabQ4Q7 } from "../api";
import SvgPlot from "./SvgPlot";

export default function CnnStepLab() {
  const [L, setL] = useState(1000);
  const [K, setK] = useState(9);
  const [P, setP] = useState(4);
  const [S, setS] = useState(2);
  const [D, setD] = useState(1);
  const [kernelsStr, setKernelsStr] = useState("5, 5");
  const [fs, setFs] = useState(2000);
  const [a, setA] = useState(2.0);
  const [cIn, setCIn] = useState(3);
  const [cOut, setCOut] = useState(10);
  const [convK, setConvK] = useState(3);
  const [data, setData] = useState(null);

  useEffect(() => {
    const kernelSizes = kernelsStr
      .split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n > 0);

    runLabQ4Q7({
      L: Number(L),
      K: Number(K),
      P: Number(P),
      S: Number(S) || 1,
      D: Number(D) || 1,
      kernel_sizes: kernelSizes.length ? kernelSizes : [5, 5],
      fs: Number(fs) || 1,
      a: Number(a) || 0.1,
      t_max: 4.0,
      c_in: Number(cIn),
      c_out: Number(cOut),
      conv_k: Number(convK),
    })
      .then(setData)
      .catch(() => {});
  }, [L, K, P, S, D, kernelsStr, fs, a, cIn, cOut, convK]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Q4 Conv1D & Receptive Field */}
        <div className="instrument-panel p-4 space-y-4">
          <div className="border-b border-[#E8E6DF] pb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Q4(a-c) / Conv1D Geometry & Receptive Field
            </span>
            <span className="text-[11px] mono-readout text-[#5C5F66]">
              conv1d_out_len
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {[
              { label: "L", val: L, set: setL },
              { label: "K", val: K, set: setK },
              { label: "P", val: P, set: setP },
              { label: "S", val: S, set: setS },
              { label: "D", val: D, set: setD },
            ].map((item) => (
              <div key={item.label}>
                <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
                  {item.label}
                </label>
                <input
                  type="number"
                  value={item.val}
                  onChange={(e) => item.set(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#141517] text-white p-3">
              <div className="text-[10px] uppercase text-[#A0A3AB]">
                Output Length (L_out)
              </div>
              <div className="text-xl font-bold mono-readout">
                {data ? data.conv1d_out_len : "—"}
              </div>
            </div>
            <div className="bg-[#F5F4F0] border border-[#D8D6CE] p-3">
              <div className="text-[10px] uppercase text-[#5C5F66]">
                Effective Kernel Width
              </div>
              <div className="text-xl font-bold mono-readout">
                {data ? data.effective_kernel_width : "—"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E8E6DF]">
            <div>
              <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
                Stacked Kernels (comma-sep)
              </label>
              <input
                type="text"
                value={kernelsStr}
                onChange={(e) => setKernelsStr(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
              />
            </div>
            <div>
              <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
                Sampling Rate fs (Hz)
              </label>
              <input
                type="number"
                value={fs}
                onChange={(e) => setFs(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#F5F4F0] border border-[#D8D6CE] p-2.5">
              <div className="text-[10px] uppercase text-[#5C5F66]">Receptive Field R</div>
              <div className="text-base font-bold mono-readout text-[#0E7C6B]">
                {data ? `${data.receptive_field} samples` : "—"}
              </div>
            </div>
            <div className="bg-[#F5F4F0] border border-[#D8D6CE] p-2.5">
              <div className="text-[10px] uppercase text-[#5C5F66]">Receptive Time</div>
              <div className="text-base font-bold mono-readout text-[#E84A1B]">
                {data ? `${data.receptive_time_ms} ms` : "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Q7 Conv2D Params + Q4(d) Step Response */}
        <div className="space-y-4">
          <div className="instrument-panel p-4 space-y-3">
            <div className="border-b border-[#E8E6DF] pb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Q7(d-e) / Conv2D Parameter Counter
              </span>
              <span className="text-[11px] mono-readout text-[#5C5F66]">
                conv2d_params(C_in, C_out, K)
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
                  C_in
                </label>
                <input
                  type="number"
                  min="1"
                  value={cIn}
                  onChange={(e) => setCIn(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
                />
              </div>
              <div>
                <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
                  C_out
                </label>
                <input
                  type="number"
                  min="1"
                  value={cOut}
                  onChange={(e) => setCOut(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
                />
              </div>
              <div>
                <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
                  Kernel K
                </label>
                <input
                  type="number"
                  min="1"
                  value={convK}
                  onChange={(e) => setConvK(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
                />
              </div>
              <div className="bg-[#141517] text-white px-3 py-1.5">
                <div className="text-[10px] uppercase text-[#A0A3AB]">Total Params</div>
                <div className="text-base font-bold mono-readout">
                  {data ? data.conv2d_params.toLocaleString() : "—"}
                </div>
              </div>
            </div>
            {data && (
              <div className="text-[11px] mono-readout text-[#5C5F66]">
                Weights: {data.weights_count.toLocaleString()} + Biases: {data.biases_count} = {data.conv2d_params.toLocaleString()}
              </div>
            )}
          </div>

          <div className="instrument-panel p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Q4(d) / Step Response y(t) = (1 − e^(-at)) / a
              </span>
              <span className="text-xs mono-readout text-[#E84A1B]">
                a = {a} | y(1) = {data ? data.step_response_at_1 : "—"}
              </span>
            </div>
            <input
              type="range"
              min="0.2"
              max="6"
              step="0.2"
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full accent-[#E84A1B]"
            />
            {data && (
              <SvgPlot
                data={data.step_curve}
                xKey="t"
                yKey="y"
                title="Continuous-Time First-Order Step Response"
                xLabel="t (s)"
                yLabel="y(t)"
                color="#0E7C6B"
                height={180}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
