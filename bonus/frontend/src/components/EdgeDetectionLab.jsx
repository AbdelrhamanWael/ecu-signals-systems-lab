import React, { useEffect, useState } from "react";
import {
  Upload,
  Play,
  Sliders,
  Cpu,
  Layers,
  ArrowLeftRight,
  Maximize2,
  X,
  RotateCcw,
} from "lucide-react";
import { runImageEdgeDetection } from "../api";

const KERNEL_PRESETS = [
  {
    id: "vertical",
    label: "Vertical Edge (Q7)",
    kernel: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
  },
  {
    id: "horizontal",
    label: "Horizontal Edge",
    kernel: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
  },
  {
    id: "sobel_x",
    label: "Sobel X",
    kernel: [
      [1, 0, -1],
      [2, 0, -2],
      [1, 0, -1],
    ],
  },
  {
    id: "sharpen",
    label: "Sharpen",
    kernel: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
  },
  {
    id: "l8",
    label: "Laplacian L8",
    kernel: [
      [1, 1, 1],
      [1, -8, 1],
      [1, 1, 1],
    ],
  },
];

const SAMPLES = [
  { id: "diagonal_star", label: "Diagonal Starburst", desc: "Radial + 45° edges" },
  { id: "geometric", label: "Geometric Shapes", desc: "Step & circular edges" },
  { id: "architecture", label: "Architectural Silhouette", desc: "Towers & window grid" },
];

export default function EdgeDetectionLab() {
  const [sampleName, setSampleName] = useState("diagonal_star");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedName, setUploadedName] = useState("");
  const [kernel, setKernel] = useState(KERNEL_PRESETS[0].kernel);
  const [activePreset, setActivePreset] = useState("vertical");
  const [bias, setBias] = useState(0);
  const [maxSize, setMaxSize] = useState(96);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compareMode, setCompareMode] = useState("relu"); // "relu" | "laplacian"
  const [splitPos, setSplitPos] = useState(50);
  const [zoomStage, setZoomStage] = useState(null); // { title, sub, src }

  const execute = async (overrideFile = uploadedFile, overrideSample = sampleName) => {
    setLoading(true);
    setError("");
    try {
      const data = await runImageEdgeDetection({
        file: overrideFile,
        sampleName: overrideFile ? null : overrideSample,
        kernel,
        bias,
        maxSize,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || "Failed to process image");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setZoomStage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateKernelCell = (r, c, value) => {
    setActivePreset("custom");
    const num = value === "" || value === "-" ? 0 : Number(value);
    setKernel((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? (Number.isNaN(num) ? 0 : num) : cell))
      )
    );
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadedFile(f);
    setUploadedName(f.name);
    execute(f, null);
  };

  const handleSampleSelect = (id) => {
    setUploadedFile(null);
    setUploadedName("");
    setSampleName(id);
    execute(null, id);
  };

  const leftImg =
    compareMode === "relu" ? result?.images?.before_relu : result?.images?.l4;
  const rightImg =
    compareMode === "relu" ? result?.images?.after_relu : result?.images?.l8;
  const leftLabel =
    compareMode === "relu" ? "BEFORE ReLU (Signed)" : "L4 (4-Neighbour)";
  const rightLabel =
    compareMode === "relu" ? "AFTER ReLU (max(0, z))" : "L8 (8-Neighbour)";

  const stages = [
    { key: "original", title: "1. Input Gray", sub: "H × W" },
    { key: "l4", title: "2. L4 Edges", sub: "4-Neighbour" },
    { key: "l8", title: "3. L8 Edges", sub: "8-Neighbour" },
    { key: "before_relu", title: "4. Pre-ReLU", sub: "Signed z" },
    { key: "after_relu", title: "5. Post-ReLU", sub: "max(0, z)" },
  ];

  return (
    <div className="space-y-5">
      {/* KPI Readout Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="instrument-panel p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
            Input → Output (Q6)
          </div>
          <div className="text-lg font-bold mono-readout text-[#1E293B] mt-1">
            {result
              ? `${result.metrics.input_shape[0]}×${result.metrics.input_shape[1]} → ${result.metrics.output_shape[0]}×${result.metrics.output_shape[1]}`
              : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#475569]">
            output_size(H, 3, 1)
          </div>
        </div>

        <div className="instrument-panel p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
            Total |L4| Response
          </div>
          <div className="text-lg font-bold mono-readout text-[#1E293B] mt-1">
            {result ? result.metrics.total_abs_l4.toLocaleString() : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#475569]">
            4-Neighbour Kernel
          </div>
        </div>

        <div className="instrument-panel p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
            Total |L8| Response
          </div>
          <div className="text-lg font-bold mono-readout mt-1 text-[#EA580C]">
            {result ? result.metrics.total_abs_l8.toLocaleString() : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#0D9488]">
            {result
              ? `${result.metrics.l8_to_l4_ratio}× L4 (+${result.metrics.l8_minus_l4.toLocaleString()})`
              : "8-Neighbour Kernel"}
          </div>
        </div>

        <div className="instrument-panel p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
            ReLU Clamped Pixels
          </div>
          <div className="text-lg font-bold mono-readout text-[#2563EB] mt-1">
            {result ? `${result.metrics.clamped_percent}%` : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#475569]">
            {result
              ? `${result.metrics.negative_pixels_clamped.toLocaleString()} / ${result.metrics.total_output_pixels.toLocaleString()} px`
              : "z < 0 → 0"}
          </div>
        </div>

        <div className="instrument-panel p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
            Pure-Python Runtime
          </div>
          <div className="text-lg font-bold mono-readout mt-1 text-[#0D9488]">
            {result ? `${result.metrics.runtime_ms} ms` : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#475569]">
            assignment.py 4-loop
          </div>
        </div>
      </div>

      {/* Main Split: Controls + Visual Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Control Rack */}
        <div className="lg:col-span-4 space-y-4">
          {/* Source Image Panel */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#1E293B]">
                <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
                01 / Input Signal Source
              </span>
              <span className="text-[11px] mono-readout text-[#475569]">
                Grayscale
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {SAMPLES.map((s) => {
                const active = !uploadedFile && sampleName === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSampleSelect(s.id)}
                    className={`text-left px-3 py-2.5 rounded border transition-all duration-150 cursor-pointer flex items-center justify-between ${
                      active
                        ? "bg-[#2563EB] text-white border-[#2563EB] shadow-xs"
                        : "bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]"
                    }`}
                  >
                    <span className="text-xs font-semibold">{s.label}</span>
                    <span
                      className={`text-[10px] mono-readout ${
                        active ? "text-[#DBEAFE]" : "text-[#475569]"
                      }`}
                    >
                      {s.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded border border-dashed border-[#2563EB] bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] text-xs font-semibold text-[#1E293B] cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="truncate">
                {uploadedName ? `Loaded: ${uploadedName}` : "Upload Real Image (PNG / JPG)"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <div className="pt-1">
              <div className="flex justify-between text-[11px] mono-readout text-[#475569] mb-1">
                <span>Max Grid Resolution</span>
                <span className="font-semibold text-[#1E293B]">{maxSize}×{maxSize} px</span>
              </div>
              <input
                type="range"
                min={48}
                max={120}
                step={8}
                value={maxSize}
                onChange={(e) => setMaxSize(Number(e.target.value))}
                className="w-full accent-[#2563EB] cursor-pointer"
              />
            </div>
          </div>

          {/* Tactile 3x3 Kernel Keypad */}
          <div className="instrument-panel p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#1E293B]">
                <Sliders className="w-3.5 h-3.5 text-[#EA580C]" />
                02 / 3×3 CNN Kernel & Bias
              </span>
              <span className="text-[11px] mono-readout text-[#475569]">
                conv2d_relu
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {KERNEL_PRESETS.map((p) => {
                const isSelected = activePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setKernel(p.kernel);
                      setActivePreset(p.id);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] mono-readout border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#1E293B] text-white border-[#1E293B]"
                        : "bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
              {kernel.map((row, ri) =>
                row.map((val, ci) => (
                  <div key={`${ri}-${ci}`} className="relative">
                    <span className="absolute top-1 left-1.5 text-[9px] mono-readout text-[#94A3B8] pointer-events-none">
                      {ri},{ci}
                    </span>
                    <input
                      type="number"
                      step="1"
                      value={val}
                      onChange={(e) => updateKernelCell(ri, ci, e.target.value)}
                      className="w-full text-center pt-4 pb-1.5 rounded bg-white border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none text-sm font-semibold mono-readout text-[#1E293B]"
                    />
                  </div>
                ))
              )}
            </div>

            <div>
              <div className="flex justify-between text-[11px] mono-readout text-[#475569] mb-1">
                <span>Layer Bias (b)</span>
                <span className="font-semibold text-[#1E293B]">{bias}</span>
              </div>
              <input
                type="range"
                min={-150}
                max={150}
                step={5}
                value={bias}
                onChange={(e) => setBias(Number(e.target.value))}
                className="w-full accent-[#EA580C] cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => execute()}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              {loading ? "Running assignment.py..." : "Execute 2D Convolution"}
            </button>

            {error && (
              <div className="p-2.5 rounded text-xs mono-readout bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-between gap-2">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => execute()}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Visual Inspection Stage */}
        <div className="lg:col-span-8 space-y-4">
          {/* Interactive Split Comparison */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#1E293B]">
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#2563EB]" />
                Interactive Optical Comparator
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCompareMode("relu")}
                  className={`px-2.5 py-1 rounded text-[11px] mono-readout border cursor-pointer transition-colors ${
                    compareMode === "relu"
                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                      : "bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]"
                  }`}
                >
                  Before vs After ReLU
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("laplacian")}
                  className={`px-2.5 py-1 rounded text-[11px] mono-readout border cursor-pointer transition-colors ${
                    compareMode === "laplacian"
                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                      : "bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]"
                  }`}
                >
                  L4 vs L8 Laplacian
                </button>
              </div>
            </div>

            {result && leftImg && rightImg ? (
              <div className="space-y-2.5">
                <div className="relative w-full max-w-[380px] mx-auto aspect-square rounded border border-[#CBD5E1] bg-[#0F172A] overflow-hidden select-none">
                  <img
                    src={rightImg}
                    alt={rightLabel}
                    className="absolute inset-0 w-full h-full object-contain"
                    style={{ imageRendering: "pixelated" }}
                  />
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  >
                    <img
                      src={leftImg}
                      alt={leftLabel}
                      className="w-full h-full object-contain"
                      style={{ imageRendering: "pixelated" }}
                    />
                  </div>
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#EA580C]"
                    style={{ left: `${splitPos}%` }}
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] mono-readout bg-[#0F172A]/85 text-white border border-[#475569]">
                    {leftLabel}
                  </span>
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] mono-readout bg-[#0F172A]/85 text-white border border-[#475569]">
                    {rightLabel}
                  </span>
                </div>
                <div className="max-w-[380px] mx-auto flex items-center gap-3">
                  <span className="text-[10px] mono-readout text-[#475569]">0%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPos}
                    onChange={(e) => setSplitPos(Number(e.target.value))}
                    className="w-full accent-[#EA580C] cursor-pointer"
                  />
                  <span className="text-[10px] mono-readout text-[#475569]">100%</span>
                </div>
                {compareMode === "relu" && (
                  <p className="text-[11px] mono-readout text-[#475569] text-center">
                    Teal = negative pre-ReLU responses · Orange = positive responses · Charcoal = 0 (clamped by ReLU)
                  </p>
                )}
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-xs mono-readout text-[#475569]">
                Initializing signal pipeline...
              </div>
            )}
          </div>

          {/* 5-Stage Pipeline Gallery */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 text-[#1E293B]">
                <Cpu className="w-3.5 h-3.5 text-[#0D9488]" />
                All 5 Output Stages (Click any card to zoom)
              </span>
              <span className="text-[11px] mono-readout text-[#475569]">
                Valid 3×3 Cross-Correlation
              </span>
            </div>

            {result && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {stages.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setZoomStage({
                        title: item.title,
                        sub: item.sub,
                        src: result.images[item.key],
                      })
                    }
                    className="group text-left rounded border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] p-2 transition-all duration-150 cursor-pointer"
                  >
                    <div className="relative aspect-square rounded bg-[#0F172A] border border-[#E2E8F0] mb-2 overflow-hidden">
                      <img
                        src={result.images[item.key]}
                        alt={item.title}
                        className="w-full h-full object-contain"
                        style={{ imageRendering: "pixelated" }}
                      />
                      <span className="absolute bottom-1.5 right-1.5 p-1 rounded bg-[#0F172A]/80 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#1E293B]">{item.title}</div>
                    <div className="text-[10px] mono-readout text-[#475569]">{item.sub}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zoom Preview Modal */}
      {zoomStage && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomStage(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-lg max-w-lg w-full p-4 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B]">{zoomStage.title}</h3>
                <p className="text-[11px] mono-readout text-[#475569]">{zoomStage.sub}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomStage(null)}
                className="p-1.5 rounded border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4 text-[#1E293B]" />
              </button>
            </div>
            <div className="aspect-square bg-[#0F172A] rounded border border-[#E2E8F0] overflow-hidden">
              <img
                src={zoomStage.src}
                alt={zoomStage.title}
                className="w-full h-full object-contain"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
