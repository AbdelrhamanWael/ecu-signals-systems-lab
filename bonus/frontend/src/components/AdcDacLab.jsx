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
        <div className="border-b border-[#E8E6DF] pb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider">
            Q3(a-c) / Digital-to-Analog Converter (DAC)
          </span>
          <span className="text-[11px] mono-readout text-[#5C5F66]">
            Output = K × Decimal
          </span>
        </div>

        <div>
          <div className="text-[11px] mono-readout text-[#5C5F66] mb-2">
            Interactive 5-Bit DAC Input Register (Click bits to toggle)
          </div>
          <div className="flex gap-2">
            {dacBits.split("").map((bit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleDacBit(idx)}
                className={`flex-1 py-3 border text-center mono-readout font-bold text-base cursor-pointer transition-colors ${
                  bit === "1"
                    ? "bg-[#E84A1B] text-white border-[#E84A1B]"
                    : "bg-[#F5F4F0] text-[#141517] border-[#D8D6CE]"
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
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Step Size K (V)
            </label>
            <input
              type="number"
              step="0.1"
              value={dacK}
              onChange={(e) => setDacK(e.target.value)}
              className="w-full px-3 py-2 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              DAC Output (dac_output)
            </label>
            <div className="px-3 py-2 text-sm font-bold mono-readout bg-[#141517] text-white">
              {data ? `${data.dac_output} V (dec ${data.dac_decimal})` : "—"}
            </div>
          </div>
        </div>

        <div className="border-t border-[#E8E6DF] pt-3 grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Reading Bits
            </label>
            <input
              type="text"
              value={readingBits}
              onChange={(e) => setReadingBits(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Measured Output
            </label>
            <input
              type="number"
              step="0.5"
              value={readingOutput}
              onChange={(e) => setReadingOutput(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Recovered K
            </label>
            <div className="px-2.5 py-1.5 text-xs font-bold mono-readout bg-[#F5F4F0] border border-[#D8D6CE] text-[#0E7C6B]">
              {data ? `${data.recovered_k} V` : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Digital-Ramp ADC Panel */}
      <div className="instrument-panel p-4 space-y-4">
        <div className="border-b border-[#E8E6DF] pb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider">
            Q3(d) / 10-Bit Digital-Ramp ADC
          </span>
          <span className="text-[11px] mono-readout text-[#5C5F66]">
            ramp_adc(VA, step, clock)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Analog VA (V)
            </label>
            <input
              type="number"
              step="0.001"
              min="0"
              max="10.23"
              value={va}
              onChange={(e) => setVa(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Step Size (V)
            </label>
            <input
              type="number"
              step="0.005"
              min="0.001"
              value={step}
              onChange={(e) => setStep(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
            />
          </div>
          <div>
            <label className="block text-[11px] mono-readout text-[#5C5F66] mb-1">
              Clock (Hz)
            </label>
            <input
              type="number"
              step="100000"
              min="1"
              value={clockHz}
              onChange={(e) => setClockHz(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs mono-readout bg-[#F5F4F0] border border-[#D8D6CE]"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[11px] mono-readout text-[#5C5F66] mb-2">
            <span>10-Bit ADC Output Register</span>
            <span>Full Scale ({nBits}-bit): {data ? `${data.full_scale} V` : "—"}</span>
          </div>
          <div className="grid grid-cols-10 gap-1">
            {(data?.adc_binary || "0000000000").split("").map((b, i) => (
              <div
                key={i}
                className={`py-2.5 text-center mono-readout text-sm font-bold border ${
                  b === "1"
                    ? "bg-[#0E7C6B] text-white border-[#0E7C6B]"
                    : "bg-[#F5F4F0] text-[#5C5F66] border-[#D8D6CE]"
                }`}
              >
                {b}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="bg-[#F5F4F0] border border-[#D8D6CE] p-2.5">
            <div className="text-[10px] uppercase text-[#5C5F66]">Steps (ceil)</div>
            <div className="text-sm font-bold mono-readout">
              {data ? data.adc_steps : "—"}
            </div>
          </div>
          <div className="bg-[#F5F4F0] border border-[#D8D6CE] p-2.5">
            <div className="text-[10px] uppercase text-[#5C5F66]">Conversion Time</div>
            <div className="text-sm font-bold mono-readout text-[#E84A1B]">
              {data ? `${data.adc_time_us} µs` : "—"}
            </div>
          </div>
          <div className="bg-[#F5F4F0] border border-[#D8D6CE] p-2.5">
            <div className="text-[10px] uppercase text-[#5C5F66]">N-Bit Setting</div>
            <input
              type="number"
              min="1"
              max="16"
              value={nBits}
              onChange={(e) => setNBits(e.target.value)}
              className="w-full text-sm font-bold mono-readout bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-2 text-xs mono-readout bg-[#FFF2EE] border border-[#E84A1B] text-[#B32D09]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
