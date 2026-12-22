"""
Bonus Interactive Signal Lab Backend (FastAPI)
Directly imports and executes core functions from root assignment.py.
"""

from __future__ import annotations

import base64
import io
import json
import math
import sys
import time
from pathlib import Path
from typing import List, Optional

import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageDraw
from pydantic import BaseModel

# Point sys.path to workspace root (two levels up from bonus/backend/main.py)
# so we import assignment.py directly with zero duplicated math.
ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import assignment  # noqa: E402

# Initialize FastAPI application metadata
app = FastAPI(
    title="ECU Signals & Systems Lab API",
    description="Interactive Signal Processing & 2D CNN Edge Detection API powered by assignment.py",
    version="1.0.0",
)

# Allow cross-origin requests from the local Vite dev/preview server (and preflight OPTIONS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Standard 3x3 4-neighbour Laplacian kernel from Question 5
L4_KERNEL = [
    [0, 1, 0],
    [1, -4, 1],
    [0, 1, 0],
]

# Standard 3x3 8-neighbour Laplacian kernel from Question 6 (captures diagonal edges too)
L8_KERNEL = [
    [1, 1, 1],
    [1, -8, 1],
    [1, 1, 1],
]


def _generate_sample_image(sample_name: str, size: int = 96) -> Image.Image:
    """Generate crisp synthetic grayscale test images with horizontal, vertical, and diagonal edges."""
    # Start with a dark charcoal 8-bit grayscale canvas ("L" mode, background intensity 24)
    img = Image.new("L", (size, size), color=24)
    draw = ImageDraw.Draw(img)

    if sample_name == "geometric":
        # High-contrast geometric shapes: rectangle, circle, triangle, and horizontal step bars
        draw.rectangle([10, 10, 42, 42], fill=235, outline=255)
        draw.ellipse([52, 12, 84, 44], fill=190, outline=255)
        draw.polygon([(14, 84), (44, 52), (44, 84)], fill=220)
        for idx, y in enumerate(range(54, 86, 8)):
            shade = 240 if idx % 2 == 0 else 60
            draw.rectangle([52, y, 86, y + 4], fill=shade)
    elif sample_name == "diagonal_star":
        # Radial starburst + border frame to highlight L4 vs L8 diagonal sensitivity
        cx, cy = size // 2, size // 2
        for angle_deg in range(0, 180, 15):
            rad = math.radians(angle_deg)
            dx = int(math.cos(rad) * (size * 0.44))
            dy = int(math.sin(rad) * (size * 0.44))
            draw.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=235, width=2)
        draw.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=20, outline=245, width=2)
        draw.rectangle([6, 6, size - 7, size - 7], outline=200, width=2)
    elif sample_name == "architecture":
        # Architectural silhouette with towers, pitched roofs, window grid, and arched doorway
        draw.rectangle([0, 76, size, size], fill=200)
        draw.rectangle([14, 34, 40, 76], fill=220)
        draw.polygon([(12, 34), (27, 14), (42, 34)], fill=245)
        draw.rectangle([40, 22, 80, 76], fill=175)
        draw.polygon([(40, 22), (60, 8), (80, 22)], fill=235)
        # Draw dark windows across the right tower
        for wy in range(30, 62, 12):
            for wx in range(47, 75, 10):
                draw.rectangle([wx, wy, wx + 5, wy + 7], fill=30)
        # Draw arched doorway on the left tower
        draw.rectangle([21, 56, 33, 76], fill=25)
        draw.pieslice([21, 50, 33, 62], 180, 360, fill=25)
    else:
        raise HTTPException(status_code=400, detail=f"Unknown sample_name: {sample_name}")

    return img


def _array_to_base64_png(arr: np.ndarray) -> str:
    """Encode a uint8 HxW (grayscale) or HxWx3 (RGB) NumPy array as a Base64 PNG data URL."""
    pil_img = Image.fromarray(arr.astype(np.uint8))
    buf = io.BytesIO()
    pil_img.save(buf, format="PNG")
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def _normalize_abs_edge_map(matrix: List[List[float]]) -> str:
    """Take absolute edge magnitudes and scale linearly to [0, 255] grayscale PNG."""
    arr = np.abs(np.array(matrix, dtype=np.float64))
    max_val = float(np.max(arr))
    # Avoid division by zero on completely flat images
    if max_val > 1e-9:
        scaled = np.clip((arr / max_val) * 255.0, 0, 255)
    else:
        scaled = np.zeros_like(arr)
    return _array_to_base64_png(scaled)


def _normalize_signed_map(matrix: List[List[float]], ref_max: float) -> str:
    """Render signed pre-ReLU responses as RGB: negative=teal, zero=charcoal, positive=orange."""
    arr = np.array(matrix, dtype=np.float64)
    h, w = arr.shape
    rgb = np.zeros((h, w, 3), dtype=np.uint8)
    scale = ref_max if ref_max > 1e-9 else 1.0
    # Normalize signed values into [-1, 1] using shared max magnitude so Before/After ReLU match scale
    norm = np.clip(arr / scale, -1.0, 1.0)

    pos = np.clip(norm, 0.0, 1.0)
    neg = np.clip(-norm, 0.0, 1.0)

    # Base charcoal (20, 21, 23): positive responses shift toward orange, negative toward teal
    rgb[..., 0] = np.clip(20 + pos * 235 - neg * 6, 0, 255)
    rgb[..., 1] = np.clip(21 + pos * 110 + neg * 155, 0, 255)
    rgb[..., 2] = np.clip(23 + pos * 45 + neg * 135, 0, 255)
    return _array_to_base64_png(rgb)


def _normalize_relu_map(matrix: List[List[float]], ref_max: float) -> str:
    """Render post-ReLU responses as RGB: clamped zeros=charcoal, positive activations=orange."""
    arr = np.array(matrix, dtype=np.float64)
    h, w = arr.shape
    rgb = np.zeros((h, w, 3), dtype=np.uint8)
    scale = ref_max if ref_max > 1e-9 else 1.0
    # Post-ReLU values are >= 0; normalize against the same ref_max for direct visual comparison
    pos = np.clip(arr / scale, 0.0, 1.0)

    rgb[..., 0] = np.clip(20 + pos * 235, 0, 255)
    rgb[..., 1] = np.clip(21 + pos * 110, 0, 255)
    rgb[..., 2] = np.clip(23 + pos * 45, 0, 255)
    return _array_to_base64_png(rgb)


# Health check endpoint confirming assignment.py is loaded and listing all exposed functions
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "assignment_module": assignment.__file__,
        "functions_loaded": [
            "conv_full",
            "cross_corr_valid",
            "dtft",
            "magnitude_phase",
            "dac_output",
            "dac_step_from_reading",
            "full_scale",
            "ramp_adc",
            "conv1d_out_len",
            "receptive_field",
            "receptive_time_ms",
            "step_response",
            "laplacian_filter",
            "output_size",
            "conv2d_relu",
            "conv2d_params",
        ],
    }


# Bonus Endpoint: Real-Image Edge Detection (L4 vs L8) & 2D CNN ReLU Visualization
@app.post("/api/bonus/image-edge-detection")
async def image_edge_detection(
    file: Optional[UploadFile] = File(None),
    sample_name: Optional[str] = Form(None),
    kernel_json: Optional[str] = Form(None),
    bias: float = Form(0.0),
    max_size: int = Form(96),
):
    # Step 1: Load either an uploaded PNG/JPG image (converted to grayscale "L") or a built-in sample
    if file is not None:
        raw_bytes = await file.read()
        try:
            pil_img = Image.open(io.BytesIO(raw_bytes)).convert("L")
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Invalid image file: {exc}")
    elif sample_name:
        pil_img = _generate_sample_image(sample_name, size=min(max(max_size, 48), 120))
    else:
        pil_img = _generate_sample_image("diagonal_star", size=96)

    # Step 2: Safely resize so max dimension <= 120px, keeping pure-Python 4-loop filtering real-time
    clamped_max = min(max(max_size, 32), 120)
    w, h = pil_img.size
    if max(w, h) > clamped_max:
        scale = clamped_max / float(max(w, h))
        new_w = max(16, int(round(w * scale)))
        new_h = max(16, int(round(h * scale)))
        pil_img = pil_img.resize((new_w, new_h), Image.Resampling.BILINEAR)

    # Step 3: Parse user-supplied 3x3 CNN kernel or default to Q7's vertical-edge detector
    if kernel_json:
        try:
            custom_kernel = json.loads(kernel_json)
            if len(custom_kernel) != 3 or any(len(row) != 3 for row in custom_kernel):
                raise ValueError("Kernel must be 3x3")
            custom_kernel = [[float(v) for v in row] for row in custom_kernel]
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Invalid 3x3 kernel: {exc}")
    else:
        custom_kernel = [[1.0, 0.0, -1.0], [1.0, 0.0, -1.0], [1.0, 0.0, -1.0]]

    # Step 4: Convert grayscale image to a 2D Python list of ints for assignment.py
    img_arr = np.array(pil_img, dtype=np.uint8)
    img_2d = img_arr.tolist()
    H, W = len(img_2d), len(img_2d[0])

    # Step 5: Execute core assignment.py 2D functions and measure pure-Python runtime
    t0 = time.perf_counter()
    out_l4 = assignment.laplacian_filter(img_2d, L4_KERNEL)
    out_l8 = assignment.laplacian_filter(img_2d, L8_KERNEL)
    # Pre-ReLU map reuses assignment.laplacian_filter (valid 3x3 cross-correlation) + bias
    raw_conv = assignment.laplacian_filter(img_2d, custom_kernel)
    before_relu = [[val + bias for val in row] for row in raw_conv]
    # Post-ReLU map calls assignment.conv2d_relu directly
    after_relu = assignment.conv2d_relu(img_2d, custom_kernel, bias)
    runtime_ms = (time.perf_counter() - t0) * 1000.0

    # Step 6: Verify output dimensions using assignment.output_size (Q6) and compute L4 vs L8 metrics
    out_h = assignment.output_size(H, 3, 1)
    out_w = assignment.output_size(W, 3, 1)

    total_abs_l4 = float(sum(abs(v) for row in out_l4 for v in row))
    total_abs_l8 = float(sum(abs(v) for row in out_l8 for v in row))
    neg_clamped = sum(1 for row in before_relu for v in row if v < 0)
    total_out_pixels = out_h * out_w

    max_abs_conv = float(max((abs(v) for row in before_relu for v in row), default=1.0))

    # Step 7: Return Base64 PNGs for all 5 visual stages + quantitative comparison metrics
    return {
        "images": {
            "original": _array_to_base64_png(img_arr),
            "l4": _normalize_abs_edge_map(out_l4),
            "l8": _normalize_abs_edge_map(out_l8),
            "before_relu": _normalize_signed_map(before_relu, max_abs_conv),
            "after_relu": _normalize_relu_map(after_relu, max_abs_conv),
        },
        "metrics": {
            "input_shape": [H, W],
            "output_shape": [out_h, out_w],
            "total_abs_l4": round(total_abs_l4, 2),
            "total_abs_l8": round(total_abs_l8, 2),
            "l8_minus_l4": round(total_abs_l8 - total_abs_l4, 2),
            "l8_to_l4_ratio": round(total_abs_l8 / total_abs_l4, 4) if total_abs_l4 > 0 else 0.0,
            "negative_pixels_clamped": neg_clamped,
            "total_output_pixels": total_out_pixels,
            "clamped_percent": round((neg_clamped / total_out_pixels) * 100.0, 1) if total_out_pixels > 0 else 0.0,
            "runtime_ms": round(runtime_ms, 2),
        },
    }


class Q1Q2Request(BaseModel):
    x: List[float] = [1, 2, 3]
    h: List[float] = [1, 2]
    w: List[float] = [1, 0, -1]
    omega_samples: int = 129
    check_omega: float = math.pi / 2


# Lab Endpoint (Q1 & Q2): 1D Convolution, Cross-Correlation, DTFT Spectrum, and Convolution Theorem
@app.post("/api/lab/q1-q2")
def lab_q1_q2(req: Q1Q2Request):
    y_conv = assignment.conv_full(req.x, req.h)
    y_np = np.convolve(req.x, req.h).tolist() if req.x and req.h else []
    y_corr = assignment.cross_corr_valid(req.x, req.w)

    # Sample DTFT across [-pi, pi] using assignment.dtft and assignment.magnitude_phase
    omegas = np.linspace(-math.pi, math.pi, max(17, min(req.omega_samples, 513))).tolist()
    dtft_curve = []
    for om in omegas:
        zx = assignment.dtft(req.x, om)
        mag, phase = assignment.magnitude_phase(zx)
        dtft_curve.append({
            "omega": round(om, 4),
            "magnitude": round(mag, 6),
            "phase_deg": round(phase, 3),
        })

    # Verify Convolution Theorem: DTFT(x * h) == DTFT(x) * DTFT(h) at check_omega
    zy = assignment.dtft(y_conv, req.check_omega)
    zx_chk = assignment.dtft(req.x, req.check_omega)
    zh_chk = assignment.dtft(req.h, req.check_omega)
    conv_theorem_err = abs(zy - (zx_chk * zh_chk))

    return {
        "conv_full": y_conv,
        "numpy_convolve": y_np,
        "matches_numpy": all(abs(a - b) < 1e-9 for a, b in zip(y_conv, y_np)) and len(y_conv) == len(y_np),
        "cross_corr_valid": y_corr,
        "dtft_curve": dtft_curve,
        "verification": {
            "expected_len": len(req.x) + len(req.h) - 1 if req.x and req.h else 0,
            "actual_len": len(y_conv),
            "sum_y": round(sum(y_conv), 6),
            "sum_x_times_sum_h": round(sum(req.x) * sum(req.h), 6),
            "conv_theorem_error": conv_theorem_err,
            "conv_theorem_pass": conv_theorem_err < 1e-9,
        },
    }


class Q3Request(BaseModel):
    dac_bits: str = "11101"
    dac_k: float = 0.5
    reading_bits: str = "10100"
    reading_output: float = 10.0
    n_bits: int = 10
    va: float = 3.728
    step: float = 0.01
    clock_hz: float = 1_000_000.0


# Lab Endpoint (Q3): DAC Output, Step Size Recovery, Full Scale, and 10-bit Digital-Ramp ADC
@app.post("/api/lab/q3")
def lab_q3(req: Q3Request):
    if not req.dac_bits or any(c not in "01" for c in req.dac_bits):
        raise HTTPException(status_code=400, detail="dac_bits must be a non-empty binary string")
    if not req.reading_bits or any(c not in "01" for c in req.reading_bits) or int(req.reading_bits, 2) == 0:
        raise HTTPException(status_code=400, detail="reading_bits must be a non-zero binary string")
    if req.step <= 0 or req.clock_hz <= 0:
        raise HTTPException(status_code=400, detail="step and clock_hz must be positive")

    dac_out = assignment.dac_output(req.dac_bits, req.dac_k)
    recovered_k = assignment.dac_step_from_reading(req.reading_bits, req.reading_output)
    fs_val = assignment.full_scale(req.n_bits, req.step)
    adc_bits, adc_time = assignment.ramp_adc(req.va, req.step, req.clock_hz)
    steps_taken = math.ceil(req.va / req.step)

    return {
        "dac_output": round(dac_out, 6),
        "dac_decimal": int(req.dac_bits, 2),
        "recovered_k": round(recovered_k, 6),
        "full_scale": round(fs_val, 6),
        "adc_binary": adc_bits,
        "adc_decimal": int(adc_bits, 2),
        "adc_steps": steps_taken,
        "adc_time_seconds": adc_time,
        "adc_time_us": round(adc_time * 1e6, 3),
    }


class Q4Q7Request(BaseModel):
    L: int = 1000
    K: int = 9
    P: int = 4
    S: int = 2
    D: int = 1
    kernel_sizes: List[int] = [5, 5]
    fs: float = 2000.0
    a: float = 2.0
    t_max: float = 4.0
    c_in: int = 3
    c_out: int = 10
    conv_k: int = 3


# Lab Endpoint (Q4 & Q7): Conv1D Output Length, Receptive Field, Step Response Curve, and Conv2D Params
@app.post("/api/lab/q4-q7")
def lab_q4_q7(req: Q4Q7Request):
    out_len = assignment.conv1d_out_len(req.L, req.K, P=req.P, S=req.S, D=req.D)
    rf = assignment.receptive_field(req.kernel_sizes)
    rf_ms = assignment.receptive_time_ms(rf, req.fs) if req.fs > 0 else 0.0
    params = assignment.conv2d_params(req.c_in, req.c_out, req.conv_k)

    # Evaluate continuous-time step response from t = -0.5 (causal 0 region) up to t_max
    t_vals = np.linspace(-0.5, max(0.5, req.t_max), 81).tolist()
    step_curve = [
        {"t": round(t, 3), "y": round(assignment.step_response(t, req.a), 6)}
        for t in t_vals
    ]

    return {
        "conv1d_out_len": out_len,
        "effective_kernel_width": req.D * (req.K - 1) + 1,
        "receptive_field": rf,
        "receptive_time_ms": round(rf_ms, 4),
        "step_response_at_1": round(assignment.step_response(1.0, req.a), 6),
        "step_curve": step_curve,
        "conv2d_params": params,
        "weights_count": req.c_out * req.c_in * req.conv_k * req.conv_k,
        "biases_count": req.c_out,
    }
