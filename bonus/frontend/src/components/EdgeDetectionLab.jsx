import React, { useEffect, useState } from "react";
import { Upload, Play, Sliders, Cpu, Layers, ArrowLeftRight } from "lucide-react";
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
  { id: "diagonal_star", label: "Diagonal Starburst" },
  { id: "geometric", label: "Geometric Shapes" },
  { id: "architecture", label: "Architectural Silhouette" },
];

export default function EdgeDetectionLab() {
  const [sampleName, setSampleName] = useState("diagonal_star");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedName, setUploadedName] = useState("");
  const [kernel, setKernel] = useState(KERNEL_PRESETS[0].kernel);
  const [bias, setBias] = useState(0);
  const [maxSize, setMaxSize] = useState(96);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compareMode, setCompareMode] = useState("relu"); // "relu" | "laplacian"
  const [splitPos, setSplitPos] = useState(50);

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

  const updateKernelCell = (r, c, value) => {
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

  return (
    <div className="space-y-4">
      {/* KPI Readout Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="instrument-panel p-3">
          <div className="text-[11px] uppercase tracking-wider text-[#5C5F66]">
            Input → Output (Q6)
          </div>
          <div className="text-lg font-bold mono-readout mt-1">
            {result
              ? `${result.metrics.input_shape[0]}×${result.metrics.input_shape[1]} → ${result.metrics.output_shape[0]}×${result.metrics.output_shape[1]}`
              : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#5C5F66]">
            output_size(H, 3, 1)
          </div>
        </div>

        <div className="instrument-panel p-3">
          <div className="text-[11px] uppercase tracking-wider text-[#5C5F66]">
            Total |L4| Response
          </div>
          <div className="text-lg font-bold mono-readout mt-1">
            {result ? result.metrics.total_abs_l4.toLocaleString() : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#5C5F66]">
            4-Neighbour Kernel
          </div>
        </div>

        <div className="instrument-panel p-3">
          <div className="text-[11px] uppercase tracking-wider text-[#5C5F66]">
            Total |L8| Response
          </div>
          <div className="text-lg font-bold mono-readout mt-1 text-[#E84A1B]">
            {result ? result.metrics.total_abs_l8.toLocaleString() : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#0E7C6B]">
            {result
              ? `${result.metrics.l8_to_l4_ratio}× L4 (+${result.metrics.l8_minus_l4.toLocaleString()})`
              : "8-Neighbour Kernel"}
          </div>
        </div>

        <div className="instrument-panel p-3">
          <div className="text-[11px] uppercase tracking-wider text-[#5C5F66]">
            ReLU Clamped Pixels
          </div>
          <div className="text-lg font-bold mono-readout mt-1">
            {result ? `${result.metrics.clamped_percent}%` : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#5C5F66]">
            {result
              ? `${result.metrics.negative_pixels_clamped.toLocaleString()} / ${result.metrics.total_output_pixels.toLocaleString()} px`
              : "z < 0 → 0"}
          </div>
        </div>

        <div className="instrument-panel p-3">
          <div className="text-[11px] uppercase tracking-wider text-[#5C5F66]">
            Pure-Python Runtime
          </div>
          <div className="text-lg font-bold mono-readout mt-1 text-[#0E7C6B]">
            {result ? `${result.metrics.runtime_ms} ms` : "—"}
          </div>
          <div className="text-[11px] mono-readout text-[#5C5F66]">
            assignment.py 4-loop
          </div>
        </div>
      </div>

      {/* Main Split: Controls + Visual Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Control Rack */}
        <div className="lg:col-span-4 space-y-4">
          {/* Source Image Panel */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E8E6DF] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#E84A1B]" />
                01 / Input Signal Source
              </span>
              <span className="text-[11px] mono-readout text-[#5C5F66]">
                Grayscale
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {SAMPLES.map((s) => {
                const active = !uploadedFile && sampleName === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSampleSelect(s.id)}
                    className={`text-left px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#141517] text-white border-[#141517]"
                        : "bg-[#F5F4F0] text-[#141517] border-[#D8D6CE] hover:border-[#141517]"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-center gap-2 px-3 py-2.5 border border-dashed border-[#141517] bg-[#F5F4F0] hover:bg-[#ECEAE3] text-xs font-medium cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-[#E84A1B]" />
              <span>{uploadedName ? `Loaded: ${uploadedName}` : "Upload Real Image (PNG / JPG)"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <div className="pt-1">
              <div className="flex justify-between text-[11px] mono-readout text-[#5C5F66] mb-1">
                <span>Max Grid Resolution</span>
                <span>{maxSize}×{maxSize} px</span>
              </div>
              <input
                type="range"
                min={48}
                max={120}
                step={8}
                value={maxSize}
                onChange={(e) => setMaxSize(Number(e.target.value))}
                className="w-full accent-[#E84A1B]"
              />
            </div>
          </div>

          {/* Tactile 3x3 Kernel Keypad */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E8E6DF] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#E84A1B]" />
                02 / 3×3 CNN Kernel & Bias
              </span>
              <span className="text-[11px] mono-readout text-[#5C5F66]">
                conv2d_relu
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {KERNEL_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setKernel(p.kernel)}
                  className="px-2 py-1 text-[11px] mono-readout border border-[#D8D6CE] bg-[#F5F4F0] hover:border-[#141517] cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#F5F4F0] p-3 border border-[#D8D6CE]">
              {kernel.map((row, ri) =>
                row.map((val, ci) => (
                  <input
                    key={`${ri}-${ci}`}
                    type="number"
                    step="1"
                    value={val}
                    onChange={(e) => updateKernelCell(ri, ci, e.target.value)}
                    className="w-full text-center py-2 bg-white border border-[#D8D6CE] focus:border-[#E84A1B] focus:outline-none text-sm font-semibold mono-readout"
                  />
                ))
              )}
            </div>

            <div>
              <div className="flex justify-between text-[11px] mono-readout text-[#5C5F66] mb-1">
                <span>Layer Bias (b)</span>
                <span>{bias}</span>
              </div>
              <input
                type="range"
                min={-150}
                max={150}
                step={5}
                value={bias}
                onChange={(e) => setBias(Number(e.target.value))}
                className="w-full accent-[#E84A1B]"
              />
            </div>

            <button
              type="button"
              onClick={() => execute()}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#E84A1B] hover:bg-[#D13E12] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              {loading ? "Running assignment.py..." : "Execute 2D Convolution"}
            </button>

            {error && (
              <div className="p-2 text-xs mono-readout bg-[#FFF2EE] border border-[#E84A1B] text-[#B32D09]">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Right Visual Inspection Stage */}
        <div className="lg:col-span-8 space-y-4">
          {/* Interactive Split Comparison */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E6DF] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#E84A1B]" />
                Interactive Split Comparator
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCompareMode("relu")}
                  className={`px-2.5 py-1 text-[11px] mono-readout border cursor-pointer ${
                    compareMode === "relu"
                      ? "bg-[#141517] text-white border-[#141517]"
                      : "bg-[#F5F4F0] text-[#141517] border-[#D8D6CE]"
                  }`}
                >
                  Before vs After ReLU
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("laplacian")}
                  className={`px-2.5 py-1 text-[11px] mono-readout border cursor-pointer ${
                    compareMode === "laplacian"
                      ? "bg-[#141517] text-white border-[#141517]"
                      : "bg-[#F5F4F0] text-[#141517] border-[#D8D6CE]"
                  }`}
                >
                  L4 vs L8 Laplacian
                </button>
              </div>
            </div>

            {result && leftImg && rightImg ? (
              <div className="space-y-2">
                <div className="relative w-full max-w-[360px] mx-auto aspect-square border border-[#141517] bg-[#141517] overflow-hidden select-none">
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
                    className="absolute top-0 bottom-0 w-0.5 bg-[#E84A1B]"
                    style={{ left: `${splitPos}%` }}
                  />
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[10px] mono-readout bg-[#141517]/85 text-white border border-[#5C5F66]">
                    {leftLabel}
                  </span>
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[10px] mono-readout bg-[#141517]/85 text-white border border-[#5C5F66]">
                    {rightLabel}
                  </span>
                </div>
                <div className="max-w-[360px] mx-auto">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPos}
                    onChange={(e) => setSplitPos(Number(e.target.value))}
                    className="w-full accent-[#E84A1B]"
                  />
                </div>
                {compareMode === "relu" && (
                  <p className="text-[11px] mono-readout text-[#5C5F66] text-center">
                    Teal = negative pre-ReLU responses · Vermilion = positive responses · Charcoal = 0 (clamped by ReLU)
                  </p>
                )}
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-xs mono-readout text-[#5C5F66]">
                Initializing signal pipeline...
              </div>
            )}
          </div>

          {/* 5-Stage Pipeline Gallery */}
          <div className="instrument-panel p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E8E6DF] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#0E7C6B]" />
                All 5 Output Stages (Generated by assignment.py)
              </span>
              <span className="text-[11px] mono-readout text-[#5C5F66]">
                Valid 3×3 Cross-Correlation
              </span>
            </div>

            {result && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { key: "original", title: "1. Input Gray", sub: "H × W" },
                  { key: "l4", title: "2. L4 Edges", sub: "4-Neighbour" },
                  { key: "l8", title: "3. L8 Edges", sub: "8-Neighbour" },
                  { key: "before_relu", title: "4. Pre-ReLU", sub: "Signed z" },
                  { key: "after_relu", title: "5. Post-ReLU", sub: "max(0, z)" },
                ].map((item) => (
                  <div key={item.key} className="border border-[#D8D6CE] bg-[#F5F4F0] p-2">
                    <div className="aspect-square bg-[#141517] border border-[#D8D6CE] mb-2 overflow-hidden">
                      <img
                        src={result.images[item.key]}
                        alt={item.title}
                        className="w-full h-full object-contain"
                        style={{ imageRendering: "pixelated" }}
                      />
                    </div>
                    <div className="text-xs font-semibold text-[#141517]">{item.title}</div>
                    <div className="text-[10px] mono-readout text-[#5C5F66]">{item.sub}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
