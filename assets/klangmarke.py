"""Erzeugt die Klangmarke von FocusFlow (assets/klangmarke.wav).

KI-generiertes Skript (Claude, Anthropic), rein synthetisch erzeugt – es werden keine fremden
Samples oder Aufnahmen verwendet. Dient als Nachweis der Urheberschaft.

Motiv (ca. 1,1 s):
  1. gleitender Ton von E5 (659 Hz) hinauf zu H5 (988 Hz)
  2. heller Glockenton E6 (1319 Hz)
  3. ruhiger Abschlusston H5 (988 Hz)

Aufruf: python3 klangmarke.py
"""
import math
import struct
import wave

RATE = 22050


def bell(freq_start, freq_end, dur, vol=0.5, decay=5.0):
    """Glockenartiger Ton mit Obertönen und exponentiellem Ausklang."""
    out = []
    n = int(RATE * dur)
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = freq_start + (freq_end - freq_start) * min(1.0, t / (dur * 0.35))
        phase += 2 * math.pi * f / RATE
        attack = min(1.0, t / 0.01)
        env = attack * math.exp(-decay * t)
        s = math.sin(phase) + 0.35 * math.sin(2 * phase) + 0.12 * math.sin(3 * phase)
        out.append(vol * env * s / 1.47)
    return out


def mix(track, part, start):
    offset = int(start * RATE)
    needed = offset + len(part)
    if len(track) < needed:
        track.extend([0.0] * (needed - len(track)))
    for i, v in enumerate(part):
        track[offset + i] += v


track = []
mix(track, bell(659.25, 987.77, 0.30, vol=0.45, decay=6), 0.00)
mix(track, bell(1318.51, 1318.51, 0.45, vol=0.50, decay=6), 0.24)
mix(track, bell(987.77, 987.77, 0.75, vol=0.45, decay=4), 0.52)
# kurzes Ausblenden am Ende
fade = int(0.05 * RATE)
for i in range(fade):
    track[-fade + i] *= 1 - i / fade

peak = max(abs(v) for v in track)
with wave.open("klangmarke.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(b"".join(struct.pack("<h", int(v / peak * 0.85 * 32767)) for v in track))
print("klangmarke.wav erzeugt:", round(len(track) / RATE, 2), "s")
