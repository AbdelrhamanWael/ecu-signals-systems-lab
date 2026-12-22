import math
import sys
from pathlib import Path
import numpy as np

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import assignment


def test_q1_conv_and_corr():
    assert assignment.conv_full([1, 2, 3], [1, 2]) == [1, 4, 7, 6]
    assert assignment.conv_full([1, 2, 3], [1, 2]) == np.convolve([1, 2, 3], [1, 2]).tolist()
    assert assignment.cross_corr_valid([1, 2, 3], [1, 2]) == [5, 8]
    assert assignment.cross_corr_valid([2, 1, 0, 3, 1, 2, 0], [1, 0, -1]) == [2, -2, -1, 1, 1]


def test_q2_dtft_and_conv_theorem():
    x = [1, 2, 1]
    assert abs(assignment.magnitude_phase(assignment.dtft(x, 0.0))[0] - 4.0) < 1e-9
    mag, phase = assignment.magnitude_phase(assignment.dtft(x, math.pi / 2))
    assert abs(mag - 2.0) < 1e-9
    assert abs(phase - (-90.0)) < 1e-9
    assert abs(assignment.magnitude_phase(assignment.dtft(x, math.pi))[0]) < 1e-9

    x2 = [1, 2, 3]
    h2 = [1, 2]
    y2 = assignment.conv_full(x2, h2)
    assert len(y2) == len(x2) + len(h2) - 1
    assert sum(y2) == sum(x2) * sum(h2) == 18
    lhs = assignment.dtft(y2, math.pi / 2)
    rhs = assignment.dtft(x2, math.pi / 2) * assignment.dtft(h2, math.pi / 2)
    assert abs(lhs - rhs) < 1e-9


def test_q3_dac_and_adc():
    assert abs(assignment.dac_output("11101", 0.5) - 14.5) < 1e-9
    assert abs(assignment.dac_step_from_reading("10100", 10) - 0.5) < 1e-9
    assert abs(assignment.full_scale(10, 0.01) - 10.23) < 1e-9
    bits, t_sec = assignment.ramp_adc(3.728, 0.01, 1e6)
    assert bits == "0101110101"
    assert abs(t_sec - 0.000373) < 1e-9


def test_q4_conv1d_and_step_response():
    assert assignment.conv1d_out_len(1000, 9, P=4, S=2, D=1) == 500
    assert assignment.conv1d_out_len(7, 3, P=1) == 7
    assert assignment.conv1d_out_len(7, 3, D=2) == 3
    assert assignment.receptive_field([5, 5]) == 9
    assert abs(assignment.receptive_time_ms(9, 2000) - 4.0) < 1e-9
    assert abs(assignment.step_response(1, 2) - 0.43233235838169365) < 1e-6
    assert assignment.step_response(-0.5, 2) == 0.0


def test_q5_q6_laplacian_and_output_size():
    impulse_5x5 = [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
    ]
    L4 = [[0, 1, 0], [1, -4, 1], [0, 1, 0]]
    L8 = [[1, 1, 1], [1, -8, 1], [1, 1, 1]]
    assert assignment.laplacian_filter(impulse_5x5, L4) == L4
    assert assignment.laplacian_filter([[0, 1, 0], [1, 5, 1], [0, 1, 0]], L4) == [[-16]]
    assert assignment.laplacian_filter([[7, 7, 7], [7, 7, 7], [7, 7, 7]], L4) == [[0]]
    assert assignment.laplacian_filter(impulse_5x5, L8) == L8
    assert assignment.output_size(5, 3, 1) == 3
    assert assignment.output_size(7, 3, 2) == 3


def test_q7_conv2d_relu_and_params():
    img = [
        [1, 2, 0, 1],
        [0, 1, 3, 1],
        [2, 0, 1, 0],
        [1, 1, 0, 2],
    ]
    kernel = [[1, 0, -1], [1, 0, -1], [1, 0, -1]]
    assert assignment.conv2d_relu(img, kernel, 0) == [[0, 1], [0, 0]]
    assert assignment.conv2d_params(3, 10, 3) == 280
