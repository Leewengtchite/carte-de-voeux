"""Génère une ambiance instrumentale douce et festive (original, libre de droits)."""
import math
import os
import struct
import wave

import lameenc
import numpy as np

SR = 44100
DURATION = 32.0
N = int(SR * DURATION)


def env_adsr(n, a=0.02, d=0.18, s=0.55, r=0.35):
    t = np.linspace(0, n / SR, n, endpoint=False)
    total = n / SR
    out = np.zeros(n)
    for i, ti in enumerate(t):
        if ti < a:
            out[i] = ti / a
        elif ti < a + d:
            out[i] = 1 - (1 - s) * ((ti - a) / d)
        elif ti < total - r:
            out[i] = s
        else:
            remain = max(total - ti, 0)
            out[i] = s * (remain / r)
    return out


def piano(freq, dur, amp=0.18):
    n = int(SR * dur)
    t = np.arange(n) / SR
    # quelques harmoniques pour un timbre chaud
    wave_ = (
        np.sin(2 * np.pi * freq * t)
        + 0.45 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 3.2)
        + 0.18 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 5.0)
        + 0.08 * np.sin(2 * np.pi * freq * 4.02 * t) * np.exp(-t * 7.0)
    )
    decay = np.exp(-t * 1.55)
    attack = np.minimum(t / 0.012, 1.0)
    return amp * wave_ * decay * attack


def pad(freq, n, amp=0.045):
    t = np.arange(n) / SR
    slow = 0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t)
    tone = (
        np.sin(2 * np.pi * freq * t)
        + 0.35 * np.sin(2 * np.pi * freq * 1.003 * t)
        + 0.2 * np.sin(2 * np.pi * (freq * 2) * t)
    )
    fade = np.ones(n)
    fade_n = int(1.6 * SR)
    fade[:fade_n] = np.linspace(0, 1, fade_n)
    fade[-fade_n:] = np.linspace(1, 0, fade_n)
    return amp * tone * slow * fade


def place(buf, start, signal):
    i = int(start * SR)
    j = min(len(buf), i + len(signal))
    if i >= len(buf) or j <= i:
        return
    buf[i:j] += signal[: j - i]


# Gamme chaleureuse en fa majeur
F3, A3, C4 = 174.61, 220.00, 261.63
F4, G4, A4, Bb4, C5, D5, E5, F5 = 349.23, 392.00, 440.00, 466.16, 523.25, 587.33, 659.25, 698.46
G3, Bb3 = 196.00, 233.08

left = np.zeros(N)
right = np.zeros(N)

# Nappe
for buf, det in ((left, 1.0), (right, 1.004)):
    buf += pad(F3 * det, N, 0.05)
    buf += pad(C4 * det, N, 0.032)
    buf += pad(A3 * det, N, 0.028)

# Arpèges discrets
pattern = [F4, A4, C5, A4, G4, Bb4, D5, Bb4]
t0 = 0.4
step = 0.42
idx = 0
while t0 < DURATION - 2.2:
    note = pattern[idx % len(pattern)]
    sig = piano(note, 1.35, amp=0.11 + 0.02 * math.sin(idx / 5))
    pan = 0.35 + 0.3 * math.sin(idx / 3.0)
    place(left, t0, sig * (1 - pan + 0.35))
    place(right, t0, sig * (pan + 0.35))
    t0 += step
    idx += 1

# Mélodie principale, lente
melody = [
    (1.2, C5, 1.6, 0.16),
    (2.8, A4, 1.4, 0.14),
    (4.2, F4, 1.8, 0.15),
    (6.0, G4, 1.2, 0.13),
    (7.2, A4, 1.8, 0.15),
    (9.0, C5, 1.5, 0.16),
    (10.6, D5, 1.2, 0.14),
    (11.8, C5, 2.0, 0.15),
    (14.0, A4, 1.6, 0.14),
    (15.6, F5, 1.8, 0.13),
    (17.4, E5, 1.3, 0.13),
    (18.7, D5, 1.3, 0.13),
    (20.0, C5, 2.2, 0.16),
    (22.4, A4, 1.5, 0.14),
    (23.9, C5, 1.8, 0.15),
    (25.8, F5, 2.4, 0.12),
    (28.4, C5, 2.6, 0.13),
]
for start, freq, dur, amp in melody:
    sig = piano(freq, dur, amp=amp)
    place(left, start, sig * 0.92)
    place(right, start + 0.012, sig)

# Cloches légères
bells = [(3.6, F5), (8.4, C5), (13.2, A4), (19.2, F5), (26.8, C5)]
for start, freq in bells:
    n = int(SR * 2.4)
    t = np.arange(n) / SR
    sig = 0.045 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 1.8)
    sig += 0.02 * np.sin(2 * np.pi * freq * 2.01 * t) * np.exp(-t * 2.6)
    place(left, start, sig)
    place(right, start + 0.02, sig * 0.9)

# Normalisation douce
peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
gain = 0.78 / peak
left *= gain
right *= gain

# Léger fondu
fade = int(0.8 * SR)
left[:fade] *= np.linspace(0, 1, fade)
right[:fade] *= np.linspace(0, 1, fade)
left[-fade:] *= np.linspace(1, 0, fade)
right[-fade:] *= np.linspace(1, 0, fade)

pcm = np.empty(N * 2, dtype=np.int16)
pcm[0::2] = np.clip(left * 32767, -32767, 32767).astype(np.int16)
pcm[1::2] = np.clip(right * 32767, -32767, 32767).astype(np.int16)

out_dir = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
os.makedirs(out_dir, exist_ok=True)
mp3_path = os.path.join(out_dir, "ambiance.mp3")

encoder = lameenc.Encoder()
encoder.set_bit_rate(128)
encoder.set_in_sample_rate(SR)
encoder.set_channels(2)
encoder.set_quality(2)
mp3 = encoder.encode(pcm.tobytes())
mp3 += encoder.flush()
with open(mp3_path, "wb") as f:
    f.write(mp3)
print("wrote", mp3_path, "bytes", os.path.getsize(mp3_path))
