"""Soundtrack for the MeiteiLon Assistant trailer: the music bed from score.py, with the voices on top.

    node media/video/cues.cjs media/video/v3/index.html cues.json
    python media/video/score.py cues.json music.wav
    python media/video/v3/build_audio.py cues.json music.wav VOICE_DIR soundtrack.wav

VOICE_DIR holds the spoken lines, used as they are, only levelled:
  question.wav     the question, recorded by a person on a phone
  ans_1_1.wav      the two sentences of Gemini's answer, made by MeiteiLon TTS exactly as the app makes them
                   (male voice, Happy mood)
  ans_2_1.wav
  transcribe.wav   the Transcribe demo: an IndicVoices recording (CC BY 4.0) by a speaker held out of STT training
  read_happy.wav   the Read Aloud demo: the typed line, female voice, Happy mood (MeiteiLon TTS)
  mood_*.wav       the two mood samples (MeiteiLon TTS): female voice, Surprise style, and male voice, Storyteller
The music is ducked under every line.
"""
from __future__ import annotations

import json
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

SR = 48000
LINES = {  # cue name -> file in VOICE_DIR
    "q": "question.wav", "a1": "ans_1_1.wav", "a2": "ans_2_1.wav",
    "transcribe": "transcribe.wav", "happy": "read_happy.wav",
    "mood_happy": "mood_F_SURPRISE.wav", "mood_story": "mood_M_BOOK.wav",
}


def load(path):
    x, sr = sf.read(path, dtype="float64", always_2d=True)
    x = x.mean(1)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    x = sosfilt(butter(2, 70, btype="high", fs=SR, output="sos"), x)
    # level by the loudness of the speech itself (frames above a quarter of the loudest), to -19 dBFS
    fr = int(0.03 * SR)
    e = np.array([np.sqrt(np.mean(x[i:i + fr] ** 2)) for i in range(0, len(x) - fr, fr)])
    active = e[e > e.max() * 0.25]
    rms = np.sqrt(np.mean(active ** 2)) if len(active) else 1e-9
    x *= 10 ** (-19 / 20) / rms
    n = int(0.01 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def main():
    cues, music_path, voice_dir, out = sys.argv[1:5]
    cues = json.load(open(cues))
    music, sr = sf.read(music_path, dtype="float64", always_2d=True)
    assert sr == SR
    music = music.T
    n = music.shape[1]
    voice = np.zeros(n)
    duck = np.zeros(n)
    for name, t in cues["voice"].items():
        x = load(f"{voice_dir}/{LINES[name]}")
        a = int(t * SR)
        b = min(n, a + len(x))
        voice[a:b] += x[: b - a]
        duck[max(0, a - int(0.25 * SR)): min(n, b + int(0.35 * SR))] = 1.0
    # smooth the ducking so the music leans out of the way rather than cutting
    k = int(0.3 * SR)
    duck = np.convolve(duck, np.ones(k) / k, mode="same")
    gain = 1.0 - 0.72 * np.clip(duck, 0, 1)
    mix = music * gain * 0.62 + voice[None, :] * 0.95
    peak = np.abs(mix).max()
    mix = np.tanh(mix / peak * 1.15) / np.tanh(1.15) * 10 ** (-1.0 / 20)
    sf.write(out, mix.T.astype(np.float32), SR)
    print("wrote", out, f"{n / SR:.1f}s, voice lines: {len(cues['voice'])}")


if __name__ == "__main__":
    main()
