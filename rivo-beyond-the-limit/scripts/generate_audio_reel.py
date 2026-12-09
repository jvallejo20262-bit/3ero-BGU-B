"""Música ORIGINAL del reel "UN DÍA CON RIVO" (32 s, 120 BPM), sintetizada desde cero.
Estilo: house promocional, brillante y positivo. 100 % libre de derechos.
Tiempos sincronizados con src/reel/timeline.ts
Salida: public/audio/reel.wav
"""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
DUR = 32.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)
BPM = 120
B = 60 / BPM  # 0.5 s

CUTS = [3, 7, 11, 15, 19, 23, 28]  # cambios de momento


def lp(x, f, o=2):
    return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i]
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * gl * 1.414
    R[i:i + len(sig)] += sig * gain * gr * 1.414


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


# ------------------------------------------------------------ instrumentos
def kick():
    t = tt(0.45)
    f = 48 + 120 * np.exp(-t * 32)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    return np.tanh(s * 1.8 + hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 300) * 0.3)


def clap():
    t = tt(0.3)
    n = bp(rng.standard_normal(len(t)), 900, 5000)
    e = np.exp(-t * 22) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 30) * (t > 0.012) + 0.4 * np.exp(-np.maximum(t - 0.024, 0) * 26) * (t > 0.024)
    return n * e * 0.8


def hat(open_=False):
    t = tt(0.22 if open_ else 0.05)
    return hp(rng.standard_normal(len(t)), 8000) * np.exp(-t * (16 if open_ else 110))


def bass(m, d=0.22):
    t = tt(d)
    f = note(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sign(np.sin(2 * np.pi * f * t))
    return lp(s, 700) * np.minimum(t / 0.005, 1) * np.exp(-t * 6)


def pluck(m, d=0.35, bright=3500):
    t = tt(d)
    f = note(m)
    s = sum(np.sin(2 * np.pi * f * k * t + k) / k for k in range(1, 7))
    return lp(s, bright) * np.exp(-t * 9) * np.minimum(t / 0.003, 1) * 0.35


def stab(ms, d=0.3):
    return sum(pluck(m, d, 4200) for m in ms) / len(ms) * 1.6


def pad(ms, d, cutoff=1500):
    t = tt(d)
    s = np.zeros(len(t))
    for m in ms:
        for det in (-0.07, 0.0, 0.08):
            f = note(m + det)
            ph = rng.random() * 6.28
            s += sum(np.sin(2 * np.pi * f * k * t + ph * k) / k for k in range(1, 5))
    s = lp(s, cutoff)
    e = np.minimum(t / 0.6, 1) * np.minimum((d - t) / 0.6, 1)
    return s / (len(ms) * 8) * e


def noise_sweep(d, f0, f1, g=1.0, env="up"):
    n = int(d * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 1024
    for i in range(0, n, blk):
        p = i / n
        fc = f0 * (f1 / f0) ** p
        seg = bp(x[max(0, i - 4096):i + blk], max(fc * 0.7, 30), min(fc * 1.4, 20000))
        out[i:i + blk] = seg[-len(out[i:i + blk]):]
    t = np.arange(n) / n
    e = t ** 2 if env == "up" else np.sin(np.pi * t) ** 2
    return out * e * g


def riser(d, g=1.0):
    t = tt(d)
    f = 200 * (4 ** (t / d))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12 * (t / d) ** 2
    return noise_sweep(d, 300, 9000, 1.0) * g + tone * g


def whoosh(d=0.5, g=1.0):
    return noise_sweep(d, 500, 6000, g, env="bell")


def impact(g=1.0, d=2.2):
    t = tt(d)
    f = 34 + 80 * np.exp(-t * 10)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    body = lp(rng.standard_normal(len(t)), 1200) * np.exp(-t * 9)
    return np.tanh((sub * 1.3 + body * 0.8) * 1.3) * g


def pop():
    """sonido 'pop' para las tarjetas de producto"""
    t = tt(0.12)
    f = 900 * np.exp(-t * 18) + 500
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35) * 0.6


def tick():
    t = tt(0.03)
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200)


# ------------------------------------------------------------ arreglo
# Progresión C – G – Am – F (1 compás = 2 s)
PROG = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
ROOTS = [36, 43, 45, 41]
ARP = [[72, 76, 79, 84], [71, 74, 79, 83], [72, 76, 81, 84], [72, 77, 81, 84]]


def bar_of(t):
    return int(t // 2) % 4


def groove(a, b, energy=1.0, arp=True, kick_on=True):
    t = a
    while t < b - 1e-6:
        beat = int(round(t / B))
        if kick_on:
            add(kick(), t, 0.8 * energy)
        if beat % 2 == 1:
            add(clap(), t, 0.42 * energy, pan=0.05)
        add(hat(True), t + B / 2, 0.11 * energy, pan=-0.3)
        add(hat(), t + B / 4, 0.05 * energy, pan=0.35)
        add(hat(), t + 3 * B / 4, 0.05 * energy, pan=0.35)
        bi = bar_of(t)
        add(bass(ROOTS[bi]), t + B / 2, 0.5 * energy)  # bajo a contratiempo (house)
        if beat % 4 in (0, 3):
            add(stab(PROG[bi]), t + (B / 2 if beat % 4 == 3 else 0), 0.32 * energy, pan=-0.15)
        if arp:
            for k in range(4):
                add(pluck(ARP[bi][(beat * 4 + k) % 4], 0.2, 5000), t + k * B / 4, 0.13 * energy, pan=0.4 if k % 2 else -0.4)
        t += B


# HOOK 0–3 s: montaje rápido + golpe a 1.5 s + build al drop
for k in range(12):
    add(tick(), k * 0.125, 0.25)
add(stab(PROG[0]), 0.0, 0.5)
add(pad([48, 55, 60, 64], 3.2, 900), 0.0, 0.5)
for k in range(3):
    add(kick(), k * B, 0.6)
add(impact(0.9, 1.6), 1.5)
add(stab([60, 64, 67, 72]), 1.5, 0.6)
add(riser(1.5, 0.45), 1.5)
for k in range(8):  # redoble de clap acelerando
    add(clap(), 2.0 + k * 0.125, 0.12 + k * 0.03)

# DÍA 3–19 s: groove completo (más energía en el gimnasio)
groove(3.0, 7.0, 0.95, arp=False)
groove(7.0, 15.0, 1.0, arp=True)
groove(15.0, 19.0, 1.12, arp=True)
for s0 in np.arange(15.0, 19.0, B / 2):  # percusión extra gym
    add(hat(), s0 + B / 8, 0.05, pan=-0.5)

# YOGA 19–23 s: breakdown, sin bombo
for i, s0 in enumerate([19.0, 21.0]):
    add(pad(PROG[bar_of(s0)] + [PROG[bar_of(s0)][0] + 12], 2.4, 1800), s0, 0.9)
for k in range(16):
    s0 = 19.0 + k * 0.25
    add(pluck(ARP[bar_of(s0)][k % 4], 0.5, 2500), s0, 0.1, pan=0.5 if k % 2 else -0.5)
add(riser(1.5, 0.55), 21.5)
for k in range(8):
    add(clap(), 22.0 + k * 0.125, 0.1 + k * 0.035)

# HERO 23–28 s: drop
add(impact(1.1, 2.6), 23.0)
groove(23.0, 28.0, 1.1, arp=True)

# MARCA 28–32 s
add(impact(1.2, 3.0), 28.0)
add(stab([60, 64, 67, 72]), 28.0, 0.7)
groove(28.0, 31.0, 0.8, arp=True)
add(stab([60, 64, 67, 72, 76]), 31.0, 0.8)
add(pad([48, 55, 60, 64, 67], 2.0, 2500), 30.0, 0.6)
add(impact(0.6, 1.5), 31.0)

# transiciones y "pops"
for c in CUTS:
    add(whoosh(0.5, 0.32), c - 0.38, pan=0.3)
for c in [3, 7, 11, 15, 19]:
    add(pop(), c + 0.55, 0.32)
    add(pop(), c + 1.05, 0.22)

# ------------------------------------------------------------ master
mix = np.stack([L, R], 1)
mix = hp(mix.T, 28).T
fade = np.ones(N)
fs = int(31.3 * SR)
fade[fs:] = np.linspace(1, 0, N - fs)
mix *= fade[:, None]
mix = mix / np.max(np.abs(mix)) * 1.35
mix = np.tanh(mix) * 0.9
wavfile.write("public/audio/reel.wav", SR, (mix * 32767).astype(np.int16))
print("ok")
