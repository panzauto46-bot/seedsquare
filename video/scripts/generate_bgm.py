import os
import wave
import numpy as np

SR = 44100
DURATION = 96.0
N = int(SR * DURATION)
BPM = 88.0
BEAT_SEC = 60.0 / BPM
BAR_SEC = BEAT_SEC * 4.0

# Cmaj9 -> Am9 -> Fmaj9 -> G6 (warm minimalist electronic chord cycle)
CHORDS = [
    # (bass_hz, pad_notes_hz, arp_notes_hz)
    (130.81, [261.63, 329.63, 392.00, 493.88, 587.33], [523.25, 659.25, 783.99, 987.77]),
    (110.00, [220.00, 261.63, 329.63, 392.00, 493.88], [440.00, 523.25, 659.25, 783.99]),
    (87.31,  [174.61, 220.00, 261.63, 329.63, 392.00], [349.23, 440.00, 523.25, 659.25]),
    (98.00,  [196.00, 246.94, 293.66, 329.63, 440.00], [392.00, 493.88, 587.33, 659.25]),
]


def main() -> None:
    t = np.linspace(0.0, DURATION, N, endpoint=False, dtype=np.float64)
    left = np.zeros(N, dtype=np.float64)
    right = np.zeros(N, dtype=np.float64)

    num_bars = int(np.ceil(DURATION / BAR_SEC))

    # 1. Warm detuned ambient pad + gentle sub-bass
    for bar_idx in range(num_bars):
        start_s = bar_idx * BAR_SEC
        end_s = min(DURATION, (bar_idx + 1) * BAR_SEC)
        i0 = int(start_s * SR)
        i1 = int(end_s * SR)
        if i1 <= i0:
            continue
        seg_t = t[i0:i1] - start_s
        seg_len = end_s - start_s

        # Smooth cosine crossfade envelope per bar (no clicks)
        fade = min(0.55, seg_len * 0.25)
        env = np.ones_like(seg_t)
        mask_in = seg_t < fade
        env[mask_in] = 0.5 * (1.0 - np.cos(np.pi * seg_t[mask_in] / fade))
        mask_out = seg_t > (seg_len - fade)
        env[mask_out] = 0.5 * (1.0 - np.cos(np.pi * (seg_len - seg_t[mask_out]) / fade))

        bass_hz, pad_notes, _ = CHORDS[bar_idx % len(CHORDS)]

        # Sub-bass with soft 8th-note gentle breathing pulse
        pulse = 0.72 + 0.28 * np.sin(2.0 * np.pi * (seg_t / BEAT_SEC))
        bass = np.sin(2.0 * np.pi * bass_hz * seg_t) * 0.22 * pulse * env
        left[i0:i1] += bass
        right[i0:i1] += bass

        # Warm stereo detuned sine/harmonic pad
        pad_l = np.zeros_like(seg_t)
        pad_r = np.zeros_like(seg_t)
        for idx, f in enumerate(pad_notes):
            pan = (idx / max(1, len(pad_notes) - 1)) * 0.5 - 0.25
            w_l = 0.5 - pan
            w_r = 0.5 + pan
            voice_l = (
                np.sin(2.0 * np.pi * (f * 0.9985) * seg_t)
                + 0.16 * np.sin(2.0 * np.pi * (f * 2.0) * seg_t)
            )
            voice_r = (
                np.sin(2.0 * np.pi * (f * 1.0015) * seg_t)
                + 0.16 * np.sin(2.0 * np.pi * (f * 2.0) * seg_t)
            )
            pad_l += voice_l * w_l
            pad_r += voice_r * w_r

        pad_scale = 0.085 * env
        left[i0:i1] += pad_l * pad_scale
        right[i0:i1] += pad_r * pad_scale

    # 2. Delicate Rhodes-style eighth-note arpeggio plucks
    step_sec = BEAT_SEC * 0.5
    num_steps = int(DURATION / step_sec)
    arp_pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    pluck_len = int(1.1 * SR)
    pt = np.arange(pluck_len, dtype=np.float64) / SR
    pluck_atk = np.minimum(1.0, pt / 0.012)
    pluck_dec = np.exp(-pt * 3.8)

    for step in range(num_steps):
        start_s = step * step_sec
        bar_idx = int(start_s // BAR_SEC)
        _, _, arp_notes = CHORDS[bar_idx % len(CHORDS)]
        note_hz = arp_notes[arp_pattern[step % len(arp_pattern)]]

        i0 = int(start_s * SR)
        i1 = min(N, i0 + pluck_len)
        m = i1 - i0
        if m <= 0:
            continue
        p_seg = pt[:m]
        tone = (
            np.sin(2.0 * np.pi * note_hz * p_seg)
            + 0.22 * np.sin(2.0 * np.pi * (note_hz * 2.0) * p_seg) * np.exp(-p_seg * 7.5)
        ) * pluck_atk[:m] * pluck_dec[:m]

        # Gentle alternating stereo placement
        pan = 0.35 + 0.30 * np.sin(step * 0.9)
        left[i0:i1] += tone * 0.11 * (1.0 - pan)
        right[i0:i1] += tone * 0.11 * pan

    # 3. Simple stereo ping-pong delay tail for spaciousness
    d1 = int(BEAT_SEC * 0.75 * SR)
    d2 = int(BEAT_SEC * 1.50 * SR)
    wet_l = np.copy(left)
    wet_r = np.copy(right)
    wet_l[d1:] += right[:-d1] * 0.24
    wet_r[d1:] += left[:-d1] * 0.24
    wet_l[d2:] += left[:-d2] * 0.11
    wet_r[d2:] += right[:-d2] * 0.11

    # 4. Global 2s fade-in and 3.5s fade-out + soft limiting
    master_env = np.ones(N, dtype=np.float64)
    in_n = int(2.0 * SR)
    out_n = int(3.5 * SR)
    master_env[:in_n] = np.linspace(0.0, 1.0, in_n)
    master_env[-out_n:] = np.linspace(1.0, 0.0, out_n)

    wet_l = np.tanh(wet_l * master_env * 0.9) * 0.55
    wet_r = np.tanh(wet_r * master_env * 0.9) * 0.55

    stereo = np.stack([wet_l, wet_r], axis=1)
    pcm = np.clip(stereo * 32767.0, -32767.0, 32767.0).astype("<i2")

    out_path = os.path.join(os.path.dirname(__file__), "..", "public", "bgm.wav")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    size_mb = os.path.getsize(out_path) / (1024 * 1024)
    print(f"Wrote {out_path} ({size_mb:.2f} MB, {DURATION}s stereo 44.1kHz)")


if __name__ == "__main__":
    main()
