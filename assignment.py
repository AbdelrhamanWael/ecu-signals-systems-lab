"""
Egyptian Chinese University - Signals and Systems
Python Coding Project (Topics 2, 3, 4, 5)
"""

import math
import numpy as np


# ==============================================================================
# Question 1 — Convolution and the CNN Sliding Kernel
# ==============================================================================


# Compute full 1D discrete convolution of two sequences using nested loops.
def conv_full(x, h):
    if len(x) == 0 or len(h) == 0:
        return []
    out_len = len(x) + len(h) - 1
    y = []
    for i in range(out_len):
        total = 0
        for k in range(len(h)):
            idx = i - k
            if 0 <= idx < len(x):
                total += x[idx] * h[k]
        y.append(total)
    return y


# Compute valid 1D cross-correlation by sliding kernel w without flipping it.
def cross_corr_valid(x, w):
    if len(w) == 0 or len(x) < len(w):
        return []
    out_len = len(x) - len(w) + 1
    y = []
    for i in range(out_len):
        total = 0
        for k in range(len(w)):
            total += x[i + k] * w[k]
        y.append(total)
    return y


# ==============================================================================
# Question 2 — Fourier Transform of a Sequence and Convolution Properties
# ==============================================================================


# Compute the Discrete-Time Fourier Transform X(omega) of sequence x at frequency omega.
def dtft(x, omega):
    total = 0j
    for n, val in enumerate(x):
        total += val * (math.cos(omega * n) - 1j * math.sin(omega * n))
    return total


# Return the magnitude and phase (in degrees) of a complex number z.
def magnitude_phase(z):
    mag = abs(z)
    if mag < 1e-12:
        return (0.0, 0.0)
    phase_deg = math.degrees(math.atan2(z.imag, z.real))
    if abs(phase_deg) < 1e-12:
        phase_deg = 0.0
    return (mag, phase_deg)


# ==============================================================================
# Question 3 — Digital-to-Analog and Analog-to-Digital Converters
# ==============================================================================


# Convert a binary string input to an analog DAC output using step size K.
def dac_output(bits, K):
    decimal_value = int(bits, 2)
    return K * decimal_value


# Recover the DAC step size K from a known binary input string and measured output.
def dac_step_from_reading(bits, output):
    decimal_value = int(bits, 2)
    return output / decimal_value


# Calculate the full-scale output of an N-bit DAC with step size K.
def full_scale(N, K):
    return K * ((2 ** N) - 1)


# Simulate a 10-bit digital-ramp ADC and return (binary_string, conversion_time_seconds).
def ramp_adc(VA, step, clock_hz):
    steps = math.ceil(VA / step)
    binary_string = format(steps, "010b")
    time_seconds = steps / clock_hz
    return (binary_string, time_seconds)


# ==============================================================================
# Question 4 — CNN Output Length and the Continuous-Time Step Response
# ==============================================================================


# Compute the output length of a 1D convolution layer given length, kernel, padding, stride, and dilation.
def conv1d_out_len(L, K, P=0, S=1, D=1):
    effective_width = D * (K - 1) + 1
    return ((L + 2 * P - effective_width) // S) + 1


# Compute the receptive field of stacked stride-1 1D convolution layers.
def receptive_field(kernel_sizes):
    return 1 + sum(k - 1 for k in kernel_sizes)


# Convert a receptive field size R (in samples) to milliseconds given sampling rate fs (Hz).
def receptive_time_ms(R, fs):
    return ((R - 1) / fs) * 1000.0


# Compute the continuous-time step response of h(t) = exp(-a*t)u(t) at time t.
def step_response(t, a):
    if t < 0:
        return 0.0
    return (1.0 - math.exp(-a * t)) / a


# ==============================================================================
# Question 5 — Laplacian Edge Filter (4 Neighbours)
# ==============================================================================


# Slide a 3x3 kernel over a 2D image list using 4 nested loops and return the valid 2D output.
def laplacian_filter(image, kernel):
    H = len(image)
    W = len(image[0])
    out_h = H - 3 + 1
    out_w = W - 3 + 1
    output = []
    for i in range(out_h):
        row = []
        for j in range(out_w):
            acc = 0
            for ki in range(3):
                for kj in range(3):
                    acc += image[i + ki][j + kj] * kernel[ki][kj]
            row.append(acc)
        output.append(row)
    return output


# ==============================================================================
# Question 6 — Laplacian Edge Filter (8 Neighbours) and Comparison
# ==============================================================================


# Compute the valid 2D convolution output side length for input size H, kernel size K, and stride S.
def output_size(H, K, S):
    return ((H - K) // S) + 1


# ==============================================================================
# Question 7 — 2D CNN Layer on an Image with ReLU
# ==============================================================================


# Perform valid 2D cross-correlation, add bias, and apply ReLU activation element-wise.
def conv2d_relu(image, kernel, bias):
    H = len(image)
    W = len(image[0])
    Kh = len(kernel)
    Kw = len(kernel[0])
    out_h = H - Kh + 1
    out_w = W - Kw + 1
    output = []
    for i in range(out_h):
        row = []
        for j in range(out_w):
            acc = bias
            for ki in range(Kh):
                for kj in range(Kw):
                    acc += image[i + ki][j + kj] * kernel[ki][kj]
            row.append(max(0, acc))
        output.append(row)
    return output


# Calculate the total number of learnable parameters (weights + biases) in a 2D Conv layer.
def conv2d_params(C_in, C_out, K):
    return C_out * C_in * K * K + C_out


# ==============================================================================
# Verification & Test Suite
# ==============================================================================

if __name__ == "__main__":
    print("=== Question 1: Convolution & Cross-Correlation ===")
    q1_conv = conv_full([1, 2, 3], [1, 2])
    q1_np = np.convolve([1, 2, 3], [1, 2]).tolist()
    assert q1_conv == [1, 4, 7, 6] == q1_np
    q1_corr1 = cross_corr_valid([1, 2, 3], [1, 2])
    q1_corr2 = cross_corr_valid([2, 1, 0, 3, 1, 2, 0], [1, 0, -1])
    assert q1_corr1 == [5, 8]
    assert q1_corr2 == [2, -2, -1, 1, 1]
    print(f"conv_full([1, 2, 3], [1, 2]) = {q1_conv} (matches numpy.convolve: {q1_np})")
    print(f"cross_corr_valid([1, 2, 3], [1, 2]) = {q1_corr1}")
    print(f"cross_corr_valid([2, 1, 0, 3, 1, 2, 0], [1, 0, -1]) = {q1_corr2}")

    print("\n=== Question 2: DTFT & Convolution Properties ===")
    x_q2 = [1, 2, 1]
    for label, omega in [("0", 0.0), ("pi/2", math.pi / 2), ("pi", math.pi)]:
        X_val = dtft(x_q2, omega)
        mag, phase = magnitude_phase(X_val)
        print(f"X({label}) = {X_val.real:.4f}{X_val.imag:+.4f}j -> mag={mag:.4f}, phase={phase:.2f} deg")
    assert abs(magnitude_phase(dtft(x_q2, 0.0))[0] - 4.0) < 1e-9
    assert abs(magnitude_phase(dtft(x_q2, math.pi / 2))[0] - 2.0) < 1e-9
    assert abs(magnitude_phase(dtft(x_q2, math.pi / 2))[1] - (-90.0)) < 1e-9
    assert abs(magnitude_phase(dtft(x_q2, math.pi))[0]) < 1e-9

    x_conv = [1, 2, 3]
    h_conv = [1, 2]
    y_conv = conv_full(x_conv, h_conv)
    assert len(y_conv) == len(x_conv) + len(h_conv) - 1
    assert sum(y_conv) == sum(x_conv) * sum(h_conv) == 18
    lhs = dtft(y_conv, math.pi / 2)
    rhs = dtft(x_conv, math.pi / 2) * dtft(h_conv, math.pi / 2)
    assert abs(lhs - rhs) < 1e-9
    print(f"Convolution Theorem check at omega=pi/2: |DTFT(y) - DTFT(x)*DTFT(h)| = {abs(lhs - rhs):.2e} < 1e-9")

    print("\n=== Question 3: DAC & Digital-Ramp ADC ===")
    assert abs(dac_output("11101", 0.5) - 14.5) < 1e-9
    assert abs(dac_step_from_reading("10100", 10) - 0.5) < 1e-9
    assert abs(full_scale(10, 0.01) - 10.23) < 1e-9
    adc_bits, adc_time = ramp_adc(3.728, 0.01, 1e6)
    assert adc_bits == "0101110101" and abs(adc_time - 0.000373) < 1e-9
    print(f"dac_output('11101', 0.5) = {dac_output('11101', 0.5)}")
    print(f"dac_step_from_reading('10100', 10) = {dac_step_from_reading('10100', 10)}")
    print(f"full_scale(10, 0.01) = {full_scale(10, 0.01)}")
    print(f"ramp_adc(3.728, 0.01, 1e6) = ({adc_bits}, {adc_time})")

    print("\n=== Question 4: Conv1D Output Length & Step Response ===")
    assert conv1d_out_len(1000, 9, P=4, S=2, D=1) == 500
    assert conv1d_out_len(7, 3, P=1) == 7
    assert conv1d_out_len(7, 3, D=2) == 3
    assert receptive_field([5, 5]) == 9
    assert abs(receptive_time_ms(9, 2000) - 4.0) < 1e-9
    assert abs(step_response(1, 2) - 0.43233235838169365) < 1e-6
    assert step_response(-1, 2) == 0.0
    print(f"conv1d_out_len(1000, 9, P=4, S=2, D=1) = {conv1d_out_len(1000, 9, P=4, S=2, D=1)}")
    print(f"receptive_field([5, 5]) = {receptive_field([5, 5])}, time = {receptive_time_ms(9, 2000)} ms")
    print(f"step_response(1, 2) = {step_response(1, 2):.4f}")

    print("\n=== Question 5: Laplacian Edge Filter (4 Neighbours) ===")
    L4 = [
        [0, 1, 0],
        [1, -4, 1],
        [0, 1, 0],
    ]
    impulse_5x5 = [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
    ]
    out_L4 = laplacian_filter(impulse_5x5, L4)
    assert out_L4 == L4
    assert laplacian_filter([[0, 1, 0], [1, 5, 1], [0, 1, 0]], L4) == [[-16]]
    assert laplacian_filter([[7, 7, 7], [7, 7, 7], [7, 7, 7]], L4) == [[0]]
    print("L4 output on 5x5 center-impulse:", out_L4)
    print("Explanation (L4): The center value is -4 because at the center output position (1, 1), the single impulse 1 at (2, 2) aligns directly with the -4 center weight of L4 while all surrounding image pixels are 0.")

    print("\n=== Question 6: Laplacian Edge Filter (8 Neighbours) & Comparison ===")
    L8 = [
        [1, 1, 1],
        [1, -8, 1],
        [1, 1, 1],
    ]
    out_L8 = laplacian_filter(impulse_5x5, L8)
    assert out_L8 == L8
    assert output_size(5, 3, 1) == 3
    assert output_size(7, 3, 2) == 3
    total_abs_L4 = sum(abs(v) for row in out_L4 for v in row)
    total_abs_L8 = sum(abs(v) for row in out_L8 for v in row)
    print("L8 output on 5x5 center-impulse:", out_L8)
    print("Explanation (L8): Every non-center value is 1 because when the 3x3 L8 kernel is centered on any of the 8 neighbors of the impulse, the single 1 pixel falls under one of the outer 1 weights of L8 while all other pixels under the kernel are 0.")
    print(f"Total absolute response: L4 = {total_abs_L4}, L8 = {total_abs_L8}. L8 is larger than L4 by {total_abs_L8 - total_abs_L4} (2x).")

    print("\n=== Question 7: 2D CNN Layer with ReLU ===")
    img_q7 = [
        [1, 2, 0, 1],
        [0, 1, 3, 1],
        [2, 0, 1, 0],
        [1, 1, 0, 2],
    ]
    kernel_q7 = [
        [1, 0, -1],
        [1, 0, -1],
        [1, 0, -1],
    ]
    before_relu = [
        [
            sum(img_q7[i + ki][j + kj] * kernel_q7[ki][kj] for ki in range(3) for kj in range(3))
            for j in range(2)
        ]
        for i in range(2)
    ]
    after_relu = conv2d_relu(img_q7, kernel_q7, 0)
    assert before_relu == [[-1, 1], [-1, -1]]
    assert after_relu == [[0, 1], [0, 0]]
    params_q7 = conv2d_params(3, 10, 3)
    assert params_q7 == 280
    print(f"Before ReLU: {before_relu}")
    print(f"After ReLU:  {after_relu}")
    print(f"conv2d_params(3, 10, 3) = {params_q7}")
    print("\nAll 7 questions verified successfully!")
