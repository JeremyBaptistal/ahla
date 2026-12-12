#!/usr/bin/env python3
"""Free way to get Mimi's voice: generate batches on the ElevenLabs website, cut them here.

  python3 tools/audio_batches.py make
      Writes tools/batches/batch_01.txt, batch_02.txt ... (phrases separated by pauses).
      Paste each one on elevenlabs.io (voice Mimi, Eleven v4, Auto-tag off), download the MP3.

  python3 tools/audio_batches.py cut 3 path/to/download.mp3
      Cuts batch 3's MP3 into one file per phrase in audio/ and updates audio/manifest.js.

  python3 tools/audio_batches.py cut-downloads [folder]
      Finds the ElevenLabs downloads (oldest first) after the last calibration test
      and cuts them as batch 1, 2, 3...

How the cutting works: the audio has short silences between phrases, but some phrases
also pause in the middle (at a comma). So instead of cutting at every silence, it picks
exactly (number of phrases - 1) cut points that best match both long silences and the
expected length of each phrase (longer text = longer audio). Phrases whose length still
looks odd are reported so they can be redone.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_audio import ROOT, AUDIO_DIR, file_for, load_items, write_manifest  # noqa: E402

BATCH_DIR = os.path.join(ROOT, "tools", "batches")
SEPARATOR = "\n\n...\n\n"
MAX_CHARS = 240  # per batch: short enough for steady quality, ~10 batches in total


def weight(text):
    """Rough 'how long to say it': letters count, vowel marks and punctuation don't."""
    letters = re.sub(r"[ً-ْ\s،؟?!.,،]", "", text)
    return len(letters) + 2  # +2: every phrase has some minimum length


def make():
    texts = load_items()
    missing = [(k, t) for k, t in texts.items() if not os.path.exists(os.path.join(ROOT, file_for(t)))]
    batches, cur, size = [], [], 0
    for k, t in missing:
        if cur and size + len(t) > MAX_CHARS:
            batches.append(cur); cur, size = [], 0
        cur.append((k, t)); size += len(t) + 1
    if cur:
        batches.append(cur)
    os.makedirs(BATCH_DIR, exist_ok=True)
    for f in os.listdir(BATCH_DIR):
        if re.match(r"batch_\d+\.txt$", f):
            os.remove(os.path.join(BATCH_DIR, f))
    for i, b in enumerate(batches, 1):
        with open(os.path.join(BATCH_DIR, f"batch_{i:02}.txt"), "w", encoding="utf-8") as f:
            f.write(SEPARATOR.join(t for _, t in b) + "\n")
    with open(os.path.join(BATCH_DIR, "batches.json"), "w", encoding="utf-8") as f:
        json.dump([[list(p) for p in b] for b in batches], f, ensure_ascii=False, indent=1)
    total = sum(len(t) for _, t in missing)
    print(f"{len(missing)} phrases in {len(batches)} batches (~{total} characters).")
    for i, b in enumerate(batches, 1):
        print(f"  batch_{i:02}.txt: {len(b)} phrases, {sum(len(t) for _, t in b)} characters")


def silences(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af",
                          "silencedetect=noise=-35dB:d=0.1", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", path], capture_output=True, text=True).stdout)
    if len(ends) < len(starts):
        ends.append(dur)
    return list(zip(starts, ends)), dur


def plan_cuts(sil, dur, weights):
    """Choose len(weights)-1 silences to cut at. Returns [(start, end)] per phrase + per-phrase ratios."""
    speech_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    speech_end = sil[-1][0] if sil and sil[-1][1] > dur - 0.05 else dur
    cands = [(s, e) for s, e in sil if s > speech_start + 0.05 and e < speech_end - 0.05]
    n = len(weights)
    if len(cands) < n - 1:
        raise SystemExit(f"Only {len(cands) + 1} pieces of speech found, expected {n}. Wrong batch file?")
    if n == 1:
        return [(speech_start, speech_end)], [1.0]
    # seconds per weight unit, from the total speaking time minus the likeliest pauses
    gaps = sorted((e - s for s, e in cands), reverse=True)[: n - 1]
    k = (speech_end - speech_start - sum(gaps)) / sum(weights)

    def seg_cost(a, b, w):
        exp = k * w
        return ((b - a - exp) / (exp + 0.25)) ** 2

    BONUS = 3.0  # reward for cutting at a long silence (per second of silence)
    INF = float("inf")
    m = len(cands)
    # best[j][c]: cost of cutting phrases 0..j, with cut j at candidate c
    best = [[INF] * m for _ in range(n - 1)]
    prev = [[-1] * m for _ in range(n - 1)]
    for c in range(m):
        best[0][c] = seg_cost(speech_start, cands[c][0], weights[0]) - BONUS * (cands[c][1] - cands[c][0])
    for j in range(1, n - 1):
        for c in range(j, m):
            gap = cands[c][1] - cands[c][0]
            for p in range(j - 1, c):
                if best[j - 1][p] == INF:
                    continue
                v = best[j - 1][p] + seg_cost(cands[p][1], cands[c][0], weights[j]) - BONUS * gap
                if v < best[j][c]:
                    best[j][c], prev[j][c] = v, p
    last, total = -1, INF
    for c in range(n - 2, m):
        v = best[n - 2][c] + seg_cost(cands[c][1], speech_end, weights[n - 1])
        if v < total:
            total, last = v, c
    chosen = [last]
    for j in range(n - 2, 0, -1):
        chosen.append(prev[j][chosen[-1]])
    chosen.reverse()
    bounds, a = [], speech_start
    for c in chosen:
        bounds.append((a, cands[c][0])); a = cands[c][1]
    bounds.append((a, speech_end))
    ratios = [(b - a) / (k * w) for (a, b), w in zip(bounds, weights)]
    return bounds, ratios


def cut(batch_no, path):
    batches = json.load(open(os.path.join(BATCH_DIR, "batches.json"), encoding="utf-8"))
    batch = batches[batch_no - 1]
    sil, dur = silences(path)
    bounds, ratios = plan_cuts(sil, dur, [weight(t) for _, t in batch])
    os.makedirs(AUDIO_DIR, exist_ok=True)
    odd = []
    for (key, text), (a, b), r in zip(batch, bounds, ratios):
        a, b = max(0.0, a - 0.06), min(dur, b + 0.12)
        out = os.path.join(ROOT, file_for(text))
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", path, "-ss", f"{a:.3f}",
                        "-to", f"{b:.3f}", "-af", "afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse",
                        "-ac", "1", "-b:a", "64k", out], check=True)
        flag = "" if 0.45 < r < 2.2 else "   <-- check this one"
        if flag:
            odd.append(key)
        print(f"  {key:32} {b - a:5.2f}s  (x{r:.2f} expected){flag}")
    n = write_manifest(load_items())
    print(f"Batch {batch_no}: {len(batch)} phrases cut. {n} phrases now have audio.")
    if odd:
        print(f"Possibly wrong: {', '.join(odd)}")
    return odd


def cut_downloads(folder):
    files = sorted(f for f in os.listdir(folder) if f.startswith("ElevenLabs_") and f.endswith(".mp3") and "Mimi" in f)
    batches = json.load(open(os.path.join(BATCH_DIR, "batches.json"), encoding="utf-8"))
    marker = os.path.join(BATCH_DIR, "after.txt")  # downloads older than this are ignored
    after = open(marker).read().strip() if os.path.exists(marker) else ""
    files = [f for f in files if f > after]
    print(f"{len(files)} new downloads for {len(batches)} batches.")
    for i, f in enumerate(files[: len(batches)], 1):
        print(f"\nBatch {i} <- {f}")
        cut(i, os.path.join(folder, f))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "make":
        make()
    elif cmd == "cut" and len(sys.argv) == 4:
        cut(int(sys.argv[2]), sys.argv[3])
    elif cmd == "cut-downloads":
        cut_downloads(sys.argv[2] if len(sys.argv) > 2 else os.path.expanduser("~/Downloads/firefox_downloads"))
    else:
        print(__doc__)
