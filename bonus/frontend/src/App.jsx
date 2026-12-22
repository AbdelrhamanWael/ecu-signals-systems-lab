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
      <header className="bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#1E293B] text-white flex items-center justify-center font-bold mono-readout text-base shadow-xs">
              Σ
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-tight uppercase text-[#1E293B]">
                ECU Signals & Systems Lab
              </h1>
              <p className="text-[11px] mono-readout text-[#475569]">
                Topics 2–5 Interactive Instrument · Powered by assignment.py
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-[11px] mono-readout font-medium ${
              isConnected
                ? "bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]"
                : "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {isConnected
                ? "assignment.py: LIVE CONNECTED"
                : "assignment.py: OFFLINE"}
            </span>
          </div>
        </div>

        {/* Segmented Navigation Tabs */}
        <nav
          aria-label="Lab modules"
          className="max-w-7xl mx-auto px-4 sm:px-6 border-t border-[#F1F5F9] flex overflow-x-auto gap-1"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap cursor-pointer transition-colors duration-200 ${
                  active
                    ? "border-[#2563EB] text-[#2563EB] bg-[#EFF6FF]/60"
                    : "border-transparent text-[#475569] hover:text-[#1E293B] hover:bg-[#F8FAFC]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Lab Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "edge" && <EdgeDetectionLab />}
        {activeTab === "dtft" && <ConvolutionDtftLab />}
        {activeTab === "adc" && <AdcDacLab />}
        {activeTab === "cnn" && <CnnStepLab />}
      </main>

      {/* Technical Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2 text-[11px] mono-readout text-[#475569]">
          <span>Egyptian Chinese University · Signals & Systems</span>
          <span>Core Engine: Pure Python + NumPy (assignment.py)</span>
        </div>
      </footer>
    </div>
  );
}
