import React, { useEffect, useState } from "react";
import { Activity, Cpu, Radio, Binary, Layers } from "lucide-react";
import { fetchHealth } from "./api";
import EdgeDetectionLab from "./components/EdgeDetectionLab";
import ConvolutionDtftLab from "./components/ConvolutionDtftLab";
import AdcDacLab from "./components/AdcDacLab";
import CnnStepLab from "./components/CnnStepLab";

const TABS = [
  { id: "edge", label: "01 / 2D Edge & CNN ReLU", icon: Layers },
  { id: "dtft", label: "02 / Conv & DTFT", icon: Radio },
  { id: "adc", label: "03 / DAC & Ramp ADC", icon: Binary },
  { id: "cnn", label: "04 / Conv1D & Step", icon: Cpu },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("edge");
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: "offline" }));
  }, []);

  const isConnected = health?.status === "ok";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Instrumentation Bar */}
      <header className="bg-white border-b border-[#D8D6CE] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#141517] text-white flex items-center justify-center font-bold mono-readout text-sm">
              Σ
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight uppercase text-[#141517]">
                ECU Signals & Systems Lab
              </h1>
              <p className="text-[11px] mono-readout text-[#5C5F66]">
                Topics 2–5 Interactive Instrument · Powered by assignment.py
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F5F4F0] border border-[#D8D6CE]">
            <Activity
              className={`w-3.5 h-3.5 ${
                isConnected ? "text-[#0E7C6B]" : "text-[#E84A1B]"
              }`}
            />
            <span className="text-[11px] mono-readout font-medium">
              {isConnected
                ? "assignment.py: LIVE CONNECTED"
                : "assignment.py: OFFLINE"}
            </span>
          </div>
        </div>

        {/* Segmented Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 border-t border-[#E8E6DF] flex overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? "border-[#E84A1B] text-[#141517] bg-[#F5F4F0]"
                    : "border-transparent text-[#5C5F66] hover:text-[#141517]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-[#E84A1B]" : ""}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Lab Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        {activeTab === "edge" && <EdgeDetectionLab />}
        {activeTab === "dtft" && <ConvolutionDtftLab />}
        {activeTab === "adc" && <AdcDacLab />}
        {activeTab === "cnn" && <CnnStepLab />}
      </main>

      {/* Technical Footer */}
      <footer className="border-t border-[#D8D6CE] bg-white py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2 text-[11px] mono-readout text-[#5C5F66]">
          <span>Egyptian Chinese University · Signals & Systems</span>
          <span>Core Engine: Pure Python + NumPy (assignment.py)</span>
        </div>
      </footer>
    </div>
  );
}
