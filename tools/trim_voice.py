"""Cuts the silence around each recording (edge-tts leaves ~0.3 s before and ~1 s after
the voice). The game adds its own pauses, shortened when the voice is sped up.

    python3 tools/trim_voice.py            # trims every file not trimmed yet (needs ffmpeg)

Trimmed files are listed in audio/trimmed.txt so they are never re-encoded twice.
make_voice.py trims each new recording itself.
"""
import pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

root = pathlib.Path(__file__).resolve().parent.parent
audio = root / "audio"
LIST = audio / "trimmed.txt"
AF = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,"
      "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")


def trim(path):
    tmp = path.with_suffix(".t.mp3")
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(path), "-af", AF,
                        "-ar", "24000", "-ac", "1", "-b:a", "48k", str(tmp)], capture_output=True)
    if r.returncode or not tmp.exists() or tmp.stat().st_size < 500:
        tmp.unlink(missing_ok=True)
        return False
    tmp.replace(path)
    return True


def done_set():
    return set(LIST.read_text().split()) if LIST.exists() else set()


def mark(names):
    LIST.write_text("\n".join(sorted(names)) + "\n")


if __name__ == "__main__":
    done = done_set()
    files = [f for f in sorted(audio.glob("*/*.mp3")) if f"{f.parent.name}/{f.name}" not in done]
    print(len(files), "to trim")
    with ThreadPoolExecutor(8) as ex:
        for f, ok in zip(files, ex.map(trim, files)):
            if ok:
                done.add(f"{f.parent.name}/{f.name}")
    existing = {f"{f.parent.name}/{f.name}" for f in audio.glob("*/*.mp3")}
    mark(done & existing)
    print(len(done & existing), "trimmed")
