# ECU Signals & Systems — Python Coding Project & Interactive Signal Lab

Complete implementation of the **Egyptian Chinese University (ECU)** Signals & Systems Python Coding Project (Topics 2, 3, 4, and 5 — Questions 1–7), paired with an interactive **Swiss Technical Instrument** web dashboard (**FastAPI + React + Tailwind CSS**) powered directly by `assignment.py`.

---

## Repository Structure

```text
├── assignment.py                 # 100% compliant core deliverable (Stdlib + NumPy only)
├── Project.pdf                   # Official university project specification
├── README.md
└── bonus/
    ├── backend/
    │   ├── main.py               # FastAPI server importing functions directly from assignment.py
    │   └── requirements.txt
    └── frontend/
        ├── index.html
        ├── package.json
        ├── vite.config.js
        └── src/
            ├── App.jsx
            ├── api.js
            ├── index.css
            └── components/
                ├── EdgeDetectionLab.jsx      # Module 1: Real-Image Edge Detection & 2D CNN ReLU
                ├── ConvolutionDtftLab.jsx    # Module 2: Q1 & Q2 Convolution, Cross-Corr & DTFT
                ├── AdcDacLab.jsx             # Module 3: Q3 DAC & 10-Bit Digital-Ramp ADC
                ├── CnnStepLab.jsx            # Module 4: Q4 & Q7 Conv1D, Step Response & Params
                └── SvgPlot.jsx               # Precision SVG oscilloscope/spectrum plots
```

---

## Part 1: Core Assignment (`assignment.py`)

`assignment.py` uses **only Python's standard library and `numpy`** and wraps all verification output inside `if __name__ == "__main__":` so importing it has zero side effects.

### Implemented Functions

| Question | Function(s) | Description |
| :--- | :--- | :--- |
| **Q1** | `conv_full(x, h)`, `cross_corr_valid(x, w)` | Nested-loop full 1D convolution (verified against `numpy.convolve`) and valid 1D cross-correlation without flipping `w`. |
| **Q2** | `dtft(x, omega)`, `magnitude_phase(z)` | Discrete-Time Fourier Transform $X(\Omega)$ and polar conversion, plus Convolution Theorem checks at $\Omega = \pi/2$. |
| **Q3** | `dac_output(bits, K)`, `dac_step_from_reading(bits, output)`, `full_scale(N, K)`, `ramp_adc(VA, step, clock_hz)` | DAC conversion, step-size recovery, full-scale voltage, and 10-bit digital-ramp ADC simulation. |
| **Q4** | `conv1d_out_len(L, K, P=0, S=1, D=1)`, `receptive_field(kernel_sizes)`, `receptive_time_ms(R, fs)`, `step_response(t, a)` | 1D CNN output geometry, stacked receptive field & time span, and first-order continuous-time step response. |
| **Q5** | `laplacian_filter(image, kernel)` | 4-nested-loop valid 2D $3\times3$ cross-correlation tested with $L_4$ on the $5\times5$ center-impulse image. |
| **Q6** | `output_size(H, K, S)` | Valid 2D output side length and $L_4$ vs $L_8$ total absolute response comparison ($8$ vs $16$). |
| **Q7** | `conv2d_relu(image, kernel, bias)`, `conv2d_params(C_in, C_out, K)` | Valid 2D cross-correlation + bias + ReLU activation and Conv2D parameter counter (`conv2d_params(3, 10, 3) == 280`). |

### Running the Core Assignment

```bash
python assignment.py
# Or using uv:
uv run --with numpy python assignment.py
```

---

## Part 2: Bonus Interactive Signal Lab (`bonus/`)

### Quick Launch (Windows)

Double-click or run `start_lab.bat` from the repository root to automatically set up dependencies (if needed) and launch both the FastAPI backend and React frontend:

```bat
start_lab.bat
```

### Manual Setup

#### 1. Start the FastAPI Backend

```bash
cd bonus/backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### 2. Start the React + Vite Frontend

```bash
cd bonus/frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8001`.

### Bonus Features
- **Real-Image Edge Detection & 2D CNN ReLU Visualization:** Upload any PNG/JPG or select built-in test signals (`Diagonal Starburst`, `Geometric Shapes`, `Architectural Silhouette`), edit the $3\times3$ kernel matrix & bias live, and inspect **Original**, **$L_4$**, **$L_8$**, **Before ReLU**, and **After ReLU** outputs with an interactive split-screen comparator.
- **Convolution & DTFT Spectrum Analyzer:** Interactive $x[n]$, $h[n]$, and $w[n]$ inputs with live $|X(\Omega)|$ and $\angle X(\Omega)$ plots over $[-\pi, \pi]$ and Convolution Theorem verification.
- **DAC & 10-Bit Digital-Ramp ADC Bench:** Clickable binary bit-register toggles and live 10-bit ADC step/time readout.
- **Conv1D Geometry, Step Response & Conv2D Parameter Lab:** Live $L_{\text{out}}$, receptive field, $y(t) = (1 - e^{-at})/a$ curve, and parameter breakdown.
