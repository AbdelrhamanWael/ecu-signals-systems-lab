"""
Egyptian Chinese University - Signals and Systems
Python Coding Project (Topics 2, 3, 4, 5)
"""

import math  # Standard math library for cos, sin, atan2, degrees, ceil, exp, pi
import numpy as np  # NumPy used only to cross-check conv_full against np.convolve


# ==============================================================================
# Question 1 — Convolution and the CNN Sliding Kernel
# ==============================================================================


# Compute full 1D discrete convolution of two sequences using nested loops.
def conv_full(x, h):
    # Return empty list immediately if either input sequence is empty
    if len(x) == 0 or len(h) == 0:
        return []
    # Full convolution length is always N + M - 1 (from first overlap to last overlap)
    out_len = len(x) + len(h) - 1
    y = []
    # Outer loop iterates over every output sample index i
    for i in range(out_len):
        total = 0
        # Inner loop slides through each element of impulse response h[k]
        for k in range(len(h)):
            # Index i - k flips h relative to x (definition of convolution: sum x[i-k]*h[k])
            idx = i - k
            # Only multiply when x[i - k] is inside valid bounds [0, len(x) - 1] (zero-padding outside)
            if 0 <= idx < len(x):
                total += x[idx] * h[k]
        # Store the accumulated sum for output position i
        y.append(total)
    return y


# Compute valid 1D cross-correlation by sliding kernel w without flipping it.
def cross_corr_valid(x, w):
    # Return empty list if kernel is empty or longer than the input signal
    if len(w) == 0 or len(x) < len(w):
        return []
    # Valid positions only (no zero-padding): kernel must fit completely inside x
    out_len = len(x) - len(w) + 1
    y = []
    # Outer loop over each valid starting position i in x
    for i in range(out_len):
        total = 0
        # Inner loop multiplies aligned elements x[i + k] * w[k] WITHOUT flipping w
        for k in range(len(w)):
            total += x[i + k] * w[k]
        # Store the dot product for window starting at i
        y.append(total)
    return y


# ==============================================================================
# Question 2 — Fourier Transform of a Sequence and Convolution Properties
# ==============================================================================


# Compute the Discrete-Time Fourier Transform X(omega) of sequence x at frequency omega.
def dtft(x, omega):
    # Initialize complex accumulator (0j ensures Python uses complex arithmetic)
    total = 0j
    # Sum x[n] * e^(-j * omega * n) over all sample indices n
    for n, val in enumerate(x):
        # Expand e^(-j*omega*n) via Euler's formula: cos(omega*n) - j*sin(omega*n)
        total += val * (math.cos(omega * n) - 1j * math.sin(omega * n))
    return total


# Return the magnitude and phase (in degrees) of a complex number z.
def magnitude_phase(z):
    # Magnitude |z| = sqrt(real^2 + imag^2)
    mag = abs(z)
    # Guard against numerical noise when z is effectively zero (phase is undefined at 0)
    if mag < 1e-12:
        return (0.0, 0.0)
    # atan2(imag, real) gives the angle in [-pi, pi] radians; convert to degrees
    phase_deg = math.degrees(math.atan2(z.imag, z.real))
    # Clean up tiny floating-point -0.0 artifacts
    if abs(phase_deg) < 1e-12:
        phase_deg = 0.0
    return (mag, phase_deg)


# ==============================================================================
# Question 3 — Digital-to-Analog and Analog-to-Digital Converters
# ==============================================================================


# Convert a binary string input to an analog DAC output using step size K.
def dac_output(bits, K):
    # Parse base-2 binary string (e.g., "11101" -> 29) into an integer
    decimal_value = int(bits, 2)
    # Analog DAC output equals step size (resolution) K multiplied by the integer code
    return K * decimal_value


# Recover the DAC step size K from a known binary input string and measured output.
def dac_step_from_reading(bits, output):
    # Convert the known binary input string to its decimal integer value
    decimal_value = int(bits, 2)
    # Rearrange output = K * decimal_value to solve for step size K
    return output / decimal_value


# Calculate the full-scale output of an N-bit DAC with step size K.
def full_scale(N, K):
    # Maximum N-bit unsigned code is (2^N - 1), so full-scale voltage is K * (2^N - 1)
    return K * ((2 ** N) - 1)


# Simulate a 10-bit digital-ramp ADC and return (binary_string, conversion_time_seconds).
def ramp_adc(VA, step, clock_hz):
    # Ramp ADC counts up until staircase >= VA, so take ceiling of VA / step
    steps = math.ceil(VA / step)
    # Format the integer step count as a zero-padded 10-bit binary string
    binary_string = format(steps, "010b")
    # Each step takes 1 clock period (1 / clock_hz), so total time = steps / clock_hz
    time_seconds = steps / clock_hz
    return (binary_string, time_seconds)


# ==============================================================================
# Question 4 — CNN Output Length and the Continuous-Time Step Response
# ==============================================================================


# Compute the output length of a 1D convolution layer given length, kernel, padding, stride, and dilation.
def conv1d_out_len(L, K, P=0, S=1, D=1):
    # Dilation D inserts (D - 1) gaps between kernel elements, giving effective width D*(K - 1) + 1
    effective_width = D * (K - 1) + 1
    # Standard Conv1D output formula using floor division (// S) plus 1
    return ((L + 2 * P - effective_width) // S) + 1


# Compute the receptive field of stacked stride-1 1D convolution layers.
def receptive_field(kernel_sizes):
    # Start at 1 sample; each stride-1 layer of size k adds (k - 1) extra input samples to the view
    return 1 + sum(k - 1 for k in kernel_sizes)


# Convert a receptive field size R (in samples) to milliseconds given sampling rate fs (Hz).
def receptive_time_ms(R, fs):
    # R samples span (R - 1) intervals of 1/fs seconds; multiply by 1000 to convert to milliseconds
    return ((R - 1) / fs) * 1000.0


# Compute the continuous-time step response of h(t) = exp(-a*t)u(t) at time t.
def step_response(t, a):
    # Causality: u(t) = 0 for t < 0, so the system output is 0 before t = 0
    if t < 0:
        return 0.0
    # Analytical integral of exp(-a*tau) from 0 to t gives (1 - exp(-a*t)) / a
    return (1.0 - math.exp(-a * t)) / a


# ==============================================================================
# Question 5 — Laplacian Edge Filter (4 Neighbours)
# ==============================================================================


# Slide a 3x3 kernel over a 2D image list using 4 nested loops and return the valid 2D output.
def laplacian_filter(image, kernel):
    # Read input image height H (rows) and width W (columns)
    H = len(image)
    W = len(image[0])
    # Valid 3x3 cross-correlation output dimensions (no padding, stride 1)
    out_h = H - 3 + 1
    out_w = W - 3 + 1
    output = []
    # Loop 1: slide vertically over valid output rows i
    for i in range(out_h):
        row = []
        # Loop 2: slide horizontally over valid output columns j
        for j in range(out_w):
            acc = 0
            # Loop 3: iterate over 3x3 kernel rows ki
            for ki in range(3):
                # Loop 4: iterate over 3x3 kernel columns kj (no kernel flip, CNN style)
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
    # Valid (unpadded) 2D output side length: floor((H - K) / S) + 1
    return ((H - K) // S) + 1


# ==============================================================================
# Question 7 — 2D CNN Layer on an Image with ReLU
# ==============================================================================


# Perform valid 2D cross-correlation, add bias, and apply ReLU activation element-wise.
def conv2d_relu(image, kernel, bias):
    # Input image dimensions (H x W) and kernel dimensions (Kh x Kw)
    H = len(image)
    W = len(image[0])
    Kh = len(kernel)
    Kw = len(kernel[0])
    # Valid output dimensions without padding
    out_h = H - Kh + 1
    out_w = W - Kw + 1
    output = []
    # Outer 2 loops slide the kernel window across every valid (i, j) position
    for i in range(out_h):
        row = []
        for j in range(out_w):
            # Start accumulator with the scalar bias term for this filter
            acc = bias
            # Inner 2 loops compute the 2D dot product (cross-correlation)
            for ki in range(Kh):
                for kj in range(Kw):
                    acc += image[i + ki][j + kj] * kernel[ki][kj]
            # Apply ReLU non-linearity: clamp any negative activation to 0
            row.append(max(0, acc))
        output.append(row)
    return output


# Calculate the total number of learnable parameters (weights + biases) in a 2D Conv layer.
def conv2d_params(C_in, C_out, K):
    # Each of the C_out filters has C_in * K * K weights, plus 1 bias per output filter (+ C_out)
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
