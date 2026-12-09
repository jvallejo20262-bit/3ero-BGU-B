"""Banda sonora ORIGINAL de "BEYOND THE LIMIT" (35 s), sintetizada desde cero.
Sin samples ni canciones de terceros: 100 % libre de derechos.

Los tiempos están sincronizados con src/timeline.ts.
Salida: public/audio/soundtrack.wav (48 kHz, estéreo)
"""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
DUR = 35.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)
t_all = np.arange(N) / SR


def lp(x, f, o=2):
    return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i: i + len(sig)] += sig * gain * gl * 1.414
    R[i: i + len(sig)] += sig * gain * gr * 1.414


def env_ad(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0) * np.exp(-np.maximum(t - a, 0) / d)
    return e


def seg(a, b):
    """Curva de automatización lineal por tramos -> array completo."""
    return np.interp(t_all, a, b)


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- elementos
def kick(g=1.0):
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = 42 + 110 * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)
    click = hp(rng.standard_normal(n), 2000) * np.exp(-t * 400) * 0.25
    return np.tanh((s + click) * 1.6) * g


def impact(g=1.0, length=3.5):
    """Golpe cinematográfico: sub drop + cuerpo + cola de ruido."""
    n = int(length * SR); t = np.arange(n) / SR
    f = 30 + 70 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    body = lp(rng.standard_normal(n), 900) * np.exp(-t * 7) * 0.9
    tail = bp(rng.standard_normal(n), 120, 3000) * np.exp(-t * 2.2) * 0.25
    return np.tanh((sub * 1.3 + body + tail) * 1.4) * g


def whoosh(length=0.7, g=1.0, rev=False):
    n = int(length * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    # barrido de filtro por bloques
    out = np.zeros(n); blk = 512
    for i in range(0, n, blk):
        p = i / n
        fc = 300 + 5000 * (np.sin(np.pi * p) ** 2)
        out[i:i + blk] = bp(x[max(0, i - 2048):i + blk], fc * 0.6, min(fc * 1.6, 20000))[-len(out[i:i + blk]):]
    e = np.sin(np.pi * t / length) ** 2
    if rev:
        e = (t / length) ** 3
    return out * e * g


def riser(length, g=1.0):
    n = int(length * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n); blk = 1024
    for i in range(0, n, blk):
        fc = 200 * (40 ** (i / n))
        out[i:i + blk] = bp(noise[max(0, i - 4096):i + blk], fc * 0.7, min(fc * 1.5, 20000))[-len(out[i:i + blk]):]
    f = 110 * (4 ** (t / length))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    return (out + tone) * (t / length) ** 2.2 * g


def breath(length=1.1, inhale=True, g=1.0):
    n = int(length * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 500 if inhale else 350, 2600 if inhale else 1800)
    e = np.sin(np.pi * t / length) ** (1.5 if inhale else 2.5)
    return x * e * g


def step(g=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 30)
    grit = bp(rng.standard_normal(n), 800, 4000) * np.exp(-t * 60) * 0.3
    return (thud + grit) * g


def hat(g=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (18 if open_ else 90)) * g


def pad_chord(midis, length, g=1.0, cutoff=1200):
    n = int(length * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for m in midis:
        for det in (-0.08, 0.0, 0.09):
            f = note(m + det)
            ph = rng.random() * 2 * np.pi
            # saw suave aproximada (5 armónicos)
            for k in range(1, 6):
                s += np.sin(2 * np.pi * f * k * t + ph * k) / k
    s = lp(s, cutoff, 2)
    e = np.minimum(t / 0.8, 1) * np.minimum((length - t) / 0.8, 1)
    return s / (len(midis) * 9) * e * g


# ---------------------------------------------------------------- arreglo
BPM = 120
BEAT = 60 / BPM

# 0-4 s THE BEGINNING: drone + respiración + pasos + tono de tensión
drone_f = 55.0
drone = (np.sin(2 * np.pi * drone_f * t_all) + 0.5 * np.sin(2 * np.pi * drone_f * 2.003 * t_all)
         + 0.25 * np.sin(2 * np.pi * drone_f * 3.01 * t_all))
drone = lp(drone, 400) * seg([0, 1.5, 4, 9, 21, 29, 33, 35], [0, .25, .35, .22, .18, .3, .25, 0])
add(drone, 0, 0.6)
tension = np.sin(2 * np.pi * note(88) * t_all) * (1 + 0.3 * np.sin(2 * np.pi * 5.5 * t_all))
add(tension * seg([0, 1, 3.6, 4.0, 35], [0, 0.015, 0.03, 0, 0]), 0, 1.0)

for s0, inh in [(0.25, True), (1.35, False), (2.25, True), (3.15, False)]:
    add(breath(1.0, inh), s0, 0.22, pan=-0.1)
# latido del atleta en posición de salida (se acelera)
for k, s0 in enumerate([0.5, 1.25, 1.95, 2.55, 3.05]):
    add(step(), s0, 0.32 + 0.05 * k)
    add(step(), s0 + 0.2, 0.18 + 0.03 * k)
# explosión de salida (frame 96–116)
add(whoosh(0.6, 0.45), 3.15, pan=0.3)
add(step(), 3.3, 0.7, pan=-0.2)
add(step(), 3.62, 0.6, pan=0.2)
# pisadas sincronizadas con la animación de la escena 2
for s0 in [4.42, 5.11, 7.96, 8.67]:
    add(step(), s0, 0.55, pan=0.15)
# sentadilla: golpe seco al iniciar la subida explosiva
add(impact(0.35, 1.2), 6.5 + (0.68 - 0.12) / 0.78)
add(riser(1.4, 0.35), 2.6)

# 4 s: entra el pulso
add(impact(0.9, 3.0), 4.0)

# Progresión Am – F – C – G (1 compás = 2 s)
prog = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
bass_roots = [45, 41, 48, 43]
t0 = 4.0
bar = 4 * BEAT
i = 0
while t0 < 33.0:
    ch = prog[i % 4]
    cutoff = 700 if t0 < 9 else (1300 if t0 < 21 else 2200)
    if t0 >= 29:
        cutoff = 1600
    g = 0.5 if t0 < 21 else 0.65
    add(pad_chord(ch, bar + 0.6, g, cutoff), t0, 1.0, pan=-0.3)
    add(pad_chord([m + 12 for m in ch], bar + 0.6, g * 0.35, cutoff), t0, 1.0, pan=0.3)
    # bajo pulsado en corcheas (sidechain feel)
    if t0 < 29:
        root = note(bass_roots[i % 4])
        for k in range(8):
            st = t0 + k * BEAT / 2
            n = int(BEAT / 2 * SR); tt = np.arange(n) / SR
            b = np.tanh(2.2 * np.sin(2 * np.pi * root * tt)) * np.exp(-tt * 5) * np.minimum(tt / 0.02, 1)
            add(lp(b, 600), st, 0.22 if t0 < 9 else 0.3)
    t0 += bar
    i += 1

# Percusión
def drums(a, b, kick_every=1, hats=True, g=1.0):
    t = a
    k = 0
    while t < b - 1e-6:
        if k % kick_every == 0:
            add(kick(), t, 0.75 * g)
        if hats:
            add(hat(), t + BEAT / 2, 0.12 * g, pan=0.35)
        if k % 4 == 3 and hats:
            add(hat(open_=True), t + BEAT / 2, 0.08 * g, pan=-0.35)
        t += BEAT
        k += 1

drums(4.0, 8.5, kick_every=2, hats=False, g=0.9)   # proceso: pulso cardíaco
drums(9.0, 14.5, kick_every=1, hats=True, g=0.9)   # PACHA
drums(15.0, 20.0, kick_every=1, hats=True, g=1.0)  # KALLPA
drums(21.0, 28.0, kick_every=1, hats=True, g=1.1)  # HERO

# Cortes del proceso (whooshes)
for s0 in [4.6, 5.85, 7.1, 8.3]:
    add(whoosh(0.55, 0.28), s0 - 0.3, pan=(-0.4 if s0 % 2 > 1 else 0.4))

# Apariciones de producto
add(riser(1.2, 0.4), 7.8)
add(impact(1.0), 9.0)                       # PACHA
add(whoosh(0.9, 0.35), 10.6, pan=-0.5)      # macro PACHA
add(whoosh(0.8, 0.3), 12.6, pan=0.4)        # órbita PACHA
add(riser(1.5, 0.45), 13.5)
add(whoosh(0.8, 0.5), 14.6, pan=0.4)        # transición a KALLPA
add(impact(1.0), 15.0)                      # KALLPA
add(whoosh(0.9, 0.35), 16.8, pan=0.5)      # macro KALLPA
add(whoosh(0.8, 0.3), 18.8, pan=-0.4)       # órbita KALLPA
add(riser(1.8, 0.55), 19.2)
add(impact(1.15, 4.0), 21.0)                # HERO SHOT
add(whoosh(1.2, 0.3), 25.0, pan=-0.3)
add(riser(2.0, 0.6), 27.0)
add(whoosh(0.8, 0.4, rev=True), 28.2)
add(impact(1.3, 5.0), 29.0)                 # BRAND REVEAL
add(impact(0.45, 3.0), 31.6)                # slogan
# campana/acorde final brillante
n = int(3.5 * SR); tt = np.arange(n) / SR
bell = sum(np.sin(2 * np.pi * note(m) * tt) for m in (69, 76, 81, 88)) * np.exp(-tt * 1.1) / 4
add(bell, 29.0, 0.18, pan=0.2)

# ---------------------------------------------------------------- master
mix = np.stack([L, R], 1)
mix = hp(mix.T, 25).T
# fade out final
mix *= seg([0, 33.2, 35], [1, 1, 0])[:, None]
# compresión/limitador suave
peak = np.max(np.abs(mix))
mix = mix / peak * 1.25
mix = np.tanh(mix) * 0.89
wavfile.write("public/audio/soundtrack.wav", SR, (mix * 32767).astype(np.int16))
print("ok", mix.shape, float(np.max(np.abs(mix))))
