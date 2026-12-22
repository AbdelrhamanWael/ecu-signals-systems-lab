import React, { useEffect, useState } from "react";
import { runLabQ3 } from "../api";

export default function AdcDacLab() {
  const [dacBits, setDacBits] = useState("11101");
  const [dacK, setDacK] = useState(0.5);
  const [readingBits, setReadingBits] = useState("10100");
  const [readingOutput, setReadingOutput] = useState(10);
  const [nBits, setNBits] = useState(10);
  const [va, setVa] = useState(3.728);
  const [step, setStep] = useState(0.01);
  const [clockHz, setClockHz] = useState(1000000);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setError("");
    runLabQ3({
      dac_bits: dacBits,
      dac_k: Number(dacK),
      reading_bits: readingBits,
      reading_output: Number(readingOutput),
      n_bits: Number(nBits),
      va: Number(va),
      step: Number(step),
      clock_hz: Number(clockHz),
    })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [dacBits, dacK, readingBits, readingOutput, nBits, va, step, clockHz]);

  const toggleDacBit = (idx) => {
    setDacBits((prev) =>
      prev
        .split("")
        .map((b, i) => (i === idx ? (b === "1" ? "0" : "1") : b))
        .join("")
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* DAC Panel */}
      <div className="instrument-panel p-4 space-y-4">
        <div className="border-b border-[#E2E8F0] pb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1E293B]">
            Q3(a-c) / Digital-to-Analog Converter (DAC)
          </span>
          <span className="text-[11px] mono-readout text-[#475569]">
            Output = K × Decimal
          </span>
        </div>

        <div>
          <div className="text-[11px] mono-readout text-[#475569] mb-2">
            Interactive 5-Bit DAC Input Register (Click bits to toggle)
          </div>
          <div className="flex gap-2">
            {dacBits.split("").map((bit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleDacBit(idx)}
                className={`flex-1 py-3 rounded border text-center mono-readout font-bold text-base cursor-pointer transition-all duration-150 ${
                  bit === "1"
                    ? "bg-[#EA580C] text-white border-[#EA580C] shadow-xs"
                    : "bg-[#F8FAFC] text-[#1E293B] border-[#CBD5E1] hover:border-[#2563EB]"
                }`}
              >
                <div>{bit}</div>
                <div className="text-[10px] font-normal opacity-80">
                  2^{dacBits.length - 1 - idx}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Step Size K (V)
            </label>
            <input
              type="number"
              step="0.1"
              value={dacK}
              onChange={(e) => setDacK(e.target.value)}
              className="w-full px-3 py-2 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              DAC Output (dac_output)
            </label>
            <div className="px-3 py-2 rounded text-sm font-bold mono-readout bg-[#1E293B] text-white">
              {data ? `${data.dac_output} V (dec ${data.dac_decimal})` : "—"}
            </div>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] pt-3 grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Reading Bits
            </label>
            <input
              type="text"
              value={readingBits}
              onChange={(e) => setReadingBits(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Measured Output
            </label>
            <input
              type="number"
              step="0.5"
              value={readingOutput}
              onChange={(e) => setReadingOutput(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Recovered K
            </label>
            <div className="px-2.5 py-1.5 rounded text-xs font-bold mono-readout bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E]">
              {data ? `${data.recovered_k} V` : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Digital-Ramp ADC Panel */}
      <div className="instrument-panel p-4 space-y-4">
        <div className="border-b border-[#E2E8F0] pb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1E293B]">
            Q3(d) / 10-Bit Digital-Ramp ADC
          </span>
          <span className="text-[11px] mono-readout text-[#475569]">
            ramp_adc(VA, step, clock)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Analog VA (V)
            </label>
            <input
              type="number"
              step="0.001"
              min="0"
              max="10.23"
              value={va}
              onChange={(e) => setVa(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Step Size (V)
            </label>
            <input
              type="number"
              step="0.005"
              min="0.001"
              value={step}
              onChange={(e) => setStep(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#475569] mb-1">
              Clock (Hz)
            </label>
            <input
              type="number"
              step="100000"
              min="1"
              value={clockHz}
              onChange={(e) => setClockHz(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded text-xs mono-readout bg-[#F8FAFC] border border-[#CBD5E1]"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[11px] mono-readout text-[#475569] mb-2">
            <span>10-Bit ADC Output LED Register</span>
            <span>Full Scale ({nBits}-bit): {data ? `${data.full_scale} V` : "—"}</span>
          </div>
          <div className="grid grid-cols-10 gap-1.5 bg-[#0F172A] p-2.5 rounded border border-[#1E293B]">
            {(data?.adc_binary || "0000000000").split("").map((b, i) => (
              <div
                key={i}
                className={`py-2 rounded text-center mono-readout border transition-colors ${
                  b === "1"
                    ? "bg-[#0D9488]/25 text-[#5EEAD4] border-[#0D9488]"
                    : "bg-[#1E293B] text-[#64748B] border-[#334155]"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full mx-auto mb-1 ${
                    b === "1" ? "bg-[#2DD4BF]" : "bg-[#475569]"
                  }`}
                />
                <div className="text-xs font-bold">{b}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
            <div className="text-[10px] uppercase text-[#475569]">Steps (ceil)</div>
            <div className="text-sm font-bold mono-readout text-[#1E293B]">
              {data ? data.adc_steps : "—"}
            </div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
            <div className="text-[10px] uppercase text-[#475569]">Conversion Time</div>
            <div className="text-sm font-bold mono-readout text-[#EA580C]">
              {data ? `${data.adc_time_us} µs` : "—"}
            </div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5">
            <div className="text-[10px] uppercase text-[#475569]">N-Bit Setting</div>
            <input
              type="number"
              min="1"
              max="16"
              value={nBits}
              onChange={(e) => setNBits(e.target.value)}
              className="w-full text-sm font-bold mono-readout text-[#1E293B] bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-2.5 rounded text-xs mono-readout bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
