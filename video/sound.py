"""Makes the film's soundtrack from scratch, so there is nothing to license. python3 sound.py out.wav
120 beats a minute, so a beat is half a second. The bites in film.html land on beats."""
import sys, wave, numpy as np
R, L = 44100, 24.0; n = int(R * L); mix = np.zeros((n + R * 3, 2)); wet = np.zeros_like(mix); rng = np.random.default_rng(7)
def put(s, at, g=1.0, pan=.5, send=.15):
    i = int(at * R); j = min(len(mix), i + len(s)); s = s[: j - i] * g; lr = np.stack([s * np.cos(pan * np.pi / 2), s * np.sin(pan * np.pi / 2)], 1); mix[i:j] += lr; wet[i:j] += lr * send
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * R)) / R
def pluck(m, d=.9, bright=.5):
    """A plucked string: a burst of noise going round a short loop that dulls it a little each time."""
    p = max(2, int(R / hz(m))); b = rng.uniform(-1, 1, p); b = np.convolve(b, np.ones(3) / 3, 'same') * (1 - bright) + b * bright; out = np.empty(int(d * R)); k = 0
    while k < len(out): m2 = min(p, len(out) - k); out[k:k + m2] = b[:m2]; b = .5 * (b + np.roll(b, 1)) * .996; k += p
    return out * np.minimum(1, (d - tt(d)) / .05)[: len(out)]
def mallet(m, d=1.2, tail=.28): x = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * x) + .28 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x / .05)) * np.exp(-x / tail) * np.minimum(1, x / .003)
def soft(ms, d, up=.9): x = tt(d); e = np.minimum(1, x / up) * np.minimum(1, (d - x) / 1.2); return sum(np.sin(2 * np.pi * hz(m + c) * x + rng.uniform(0, 6)) + .3 * np.sin(4 * np.pi * hz(m + c) * x) for m in ms for c in (-.06, .06)) * e * (1 + .12 * np.sin(2 * np.pi * .7 * x))
def crunch(g=.5):
    """Someone biting toast: a handful of very short cracks."""
    s = np.zeros(int(.2 * R))
    for a in np.sort(rng.uniform(0, .13, 16)): x = tt(.03); c = np.diff(rng.normal(size=len(x) + 1)) * np.exp(-x / rng.uniform(.002, .008)); i = int(a * R); s[i:i + len(c)] += c[: len(s) - i] * rng.uniform(.3, 1) * (1 - a / .2)
    return np.convolve(s, np.ones(4) / 4, 'same') * g
def tick(p=1.0): x = tt(.05); return np.sin(2 * np.pi * 1500 * p * x * (1 - x * 3)) * np.exp(-x / .009)
def thud(): x = tt(.4); return np.sin(2 * np.pi * (52 * x + 40 * (1 - np.exp(-x * 22)) / 22)) * np.exp(-x / .12)
def shaker(): x = tt(.06); return np.diff(rng.normal(size=len(x) + 1)) * np.exp(-x / .015)
# The day: a walking bass and a cheerful tune.
def walk(bar, root, chord, tune, g=1):
    for b, m in enumerate((root, root + 7, root + 12, root + 7)): put(pluck(m, .6, .25), bar + b * .5, .5 * g, .5, .05)
    for b in (.25, .75, 1.25, 1.75): [put(pluck(m, .35, .5), bar + b, .11 * g, .3 + .13 * i) for i, m in enumerate(chord)]; put(shaker(), bar + b, .035 * g, .7)
    for at, m in tune: put(mallet(m), bar + at, .3 * g, .6, .3)
walk(0, 36, (60, 64, 67), ((0, 72), (.5, 76), (1, 79), (1.75, 76)))
walk(2, 33, (57, 60, 64), ((0, 81), (.5, 79), (1, 76), (1.5, 72)))
walk(4, 41, (57, 60, 65), ((0, 77), (.75, 81), (1, 84), (1.5, 81)))
for b, m in enumerate((43, 43)): put(pluck(m, .7, .25), 6 + b * .5, .5)
for at, m in ((6, 83), (6.5, 79), (6.75, 74)): put(mallet(m), at, .3, .6, .3)
# Night takes the table away.
x = tt(1.6); put(np.sin(2 * np.pi * (180 * np.exp(-x * 2.2)) * x) * np.exp(-x / .6) * np.minimum(1, x / .04), 6.95, .45, .5, .4); put(thud(), 7.75, .9)
put(soft((41, 48, 57, 64), 3.2), 7.4, .045, .45, .8)
# The dream: the same tune, slower, higher and out of focus.
put(soft((38, 45, 57, 61, 66), 3.4, .7), 9.4, .042, .4, 1); put(soft((40, 47, 56, 61, 64), 2.6, .7), 11.8, .042, .6, 1)
for i, (at, m) in enumerate(((9.75, 73), (10.5, 78), (11.25, 81), (12, 80), (12.75, 76), (13.25, 73), (9.95, 85), (11.5, 90), (13, 88))): put(mallet(m, 2.6, .9), at, .16 if i < 6 else .07, .25 + .5 * (i % 2), 1.3)
sea = np.convolve(rng.normal(size=int(5 * R)), np.ones(90) / 90, 'same'); x = tt(5); put(sea * (.5 + .5 * np.sin(2 * np.pi * .4 * x - 1.5)) * np.minimum(1, x / 1.5) * np.clip((5 - x) / .5, 0, 1), 9.6, .9, .5, .3)
# Morning. The toaster goes, and somebody has been at the toast.
x = tt(.35); put(np.sin(2 * np.pi * 240 * x * (1 + 2.5 * x)) * np.exp(-x / .07), 14.28, .5); put(mallet(96, 1.6, .5), 14.35, .3, .5, .6); put(mallet(88, 1.6, .5), 14.35, .15, .5, .6)
for i, m in enumerate((76, 72, 67)): put(mallet(m), 14.95 + i * .3, .28, .5, .4)
# A few weeks of crumbs.
walk(16.5, 41, (57, 60, 65), ((0, 77), (1, 81)), .8); walk(18.5, 43, (55, 59, 65), ((0, 79), (.5, 83), (1, 86)), .8)
order = sorted((i * 13) % 33 for i in range(33))
for o in order: put(tick(.7 + .5 * rng.random()), 17 + o * .045 + .42, .12, .3 + .4 * rng.random(), .1)
# Three big bites, the name, one nibble, and home.
for i in range(3): put(crunch(.8), 20.27 + i * .25, .9, .7 - .2 * i, .25); put(thud(), 20.27 + i * .25, .5)
for i, m in enumerate((48, 60, 64, 67, 72)): put(pluck(m, 2.6, .4), 21 + i * .03, .32 if i else .55, .3 + .1 * i, .4)
for at, m in ((21, 79), (21.5, 76), (22.5, 84), (22.75, 88)): put(mallet(m, 1.8, .5), at, .28, .55, .6)
for i, m in enumerate((36, 55, 64, 72)): put(pluck(m, 1.8, .3), 22.5 + i * .03, .3, .4 + .06 * i, .4)
# Bites and the crumbs they throw.
for b in (1, 1.5, 2, 3.5, 4, 5.5, 6, 14.95, 15.25, 15.55, 22): put(crunch(), b, 1.0, .6, .12)
for b in (1, 1.5, 2, 3.5, 4, 5.5, 6): put(tick(1), b + .55, .3, .55); put(tick(1.2), b + .77, .13, .55)
put(tick(1.3), 22.45, .3, .6)
for d, g in ((.031, .5), (.047, .42), (.083, .36), (.127, .3), (.191, .24), (.283, .18), (.419, .12), (.61, .08)): o = int(d * R); mix[o:] += g * wet[:-o, ::-1]
mix = mix[:n]; mix *= np.clip((L - np.arange(n) / R) / .7, 0, 1)[:, None]; mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * .8) * .68
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
