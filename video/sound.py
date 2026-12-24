"""Makes the film's soundtrack from scratch, so there is nothing to license. python3 sound.py out.wav"""
import sys, wave, numpy as np
R, L = 44100, 24.5; n = int(R * L); t = np.arange(n) / R; mix = np.zeros((n, 2)); rng = np.random.default_rng(4)
def env(a, b, up, down): return np.clip((t - a) / up, 0, 1) ** 1.5 * np.clip((b - t) / down, 0, 1) ** 1.5
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pad(notes, a, b, g=.05, up=1.6, down=1.8):
    e = env(a, b, up, down)
    for i, m in enumerate(notes):
        for d, side in ((-.07, 0), (.07, 1)):
            f = hz(m + d); s = sum(np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) / k ** 2.1 for k in range(1, 6))
            mix[:, side] += g * s * e * (1 + .15 * np.sin(2 * np.pi * (.13 + .03 * i) * t))
def bell(m, a, g=.16, tail=1.3, pan=.5):
    x = t - a; e = np.where(x > 0, np.exp(-np.clip(x, 0, None) / tail) * np.clip(x / .006, 0, 1), 0); f = hz(m)
    s = (np.sin(2 * np.pi * f * x) + .35 * np.sin(2 * np.pi * 2.01 * f * x) * e + .12 * np.sin(2 * np.pi * 3.98 * f * x) * e ** 2) * e
    mix[:, 0] += g * s * (1 - pan); mix[:, 1] += g * s * pan
pad([50, 57, 62, 66], 0, 5.4); pad([47, 54, 62, 66], 4, 9.6); pad([43, 50, 57, 59], 8.4, 14, .055)
pad([45, 52, 57, 61], 12.8, 16.9, .05); pad([50, 57, 62, 66, 69], 16, 21.4, .045, .5); pad([43, 50, 59, 62], 20.4, 23, .045, .8); pad([38, 50, 57, 62, 66], 21.6, 24.5, .055, 1, 1.6)
for a, m, p in ((.6, 74, .3), (3.1, 69, .45), (5.1, 71, .55)): bell(m, a, .2, 1.4, p); bell(m - 12, a, .12, .5, p)
for i, m in enumerate((66, 69, 73, 74, 78)): bell(m, 10.6 + i * .42, .07, 1.6, .3 + i * .1)
bell(81, 13.75, .13, 2.2); bell(74, 13.75, .13, 2.2)
for a, ms in ((16.35, (74, 78)), (17.85, (76, 79)), (19.35, (78, 81))):
    for i, m in enumerate(ms): bell(m, a + i * .13, .13, .9, .35 + .3 * i)
for i, m in enumerate((62, 69, 74, 78)): bell(m, 21.2 + i * .1, .12, 2.4, .25 + i * .17)
# The low drop as night takes over the day.
x = np.clip(t - 8.7, 0, None); mix += (.3 * np.sin(2 * np.pi * (34 * x + 26 * (1 - np.exp(-x * 1.4)) / 1.4)) * env(8.7, 11.4, .35, 1.8))[:, None]
air = rng.normal(size=n); k = np.ones(60) / 60; air = np.convolve(air, k, 'same'); mix += (air * .05 * (env(0, 10, 1, 2) + .6 * env(9, 16.5, 2, 1)))[:, None]
for d, g in ((.21, .28), (.37, .2), (.59, .14), (.83, .09)): o = int(d * R); mix[o:] += g * mix[:-o, ::-1]
mix *= np.clip((L - t) / 1.0, 0, 1)[:, None]; mix = np.tanh(mix * 1.1 / np.max(np.abs(mix)) ) * .8
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
