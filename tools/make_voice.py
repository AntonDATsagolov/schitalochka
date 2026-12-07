"""Record every phrase of the game, in every language, into audio/<lang>/*.mp3.

Usage (needs node and `pip install edge-tts`):
    python3 tools/make_voice.py            # records only phrases that have no file yet
    python3 tools/make_voice.py --force    # re-records everything
    python3 tools/make_voice.py kk         # only one language
Writes audio/phrases.js, which index.html loads to find the files.
"""
import asyncio, hashlib, json, pathlib, subprocess, sys

import edge_tts

VOICES = {  # language -> (neural voice, speed)
    "ru": ("ru-RU-SvetlanaNeural", "-8%"),
    "kk": ("kk-KZ-AigulNeural", "-8%"),
    "en": ("en-US-AvaNeural", "-10%"),
    "zh": ("zh-CN-XiaoxiaoNeural", "-10%"),
}

root = pathlib.Path(__file__).resolve().parent.parent
audio = root / "audio"
force = "--force" in sys.argv
only = [a for a in sys.argv[1:] if not a.startswith("--")]

phrases = json.loads(subprocess.check_output(["node", str(root / "tools" / "phrases.mjs")]))


def rel(p):
    return f'{p["lang"]}/{hashlib.md5(p["k"].encode()).hexdigest()[:10]}.mp3'


from trim_voice import trim, done_set, mark  # cut the silence around each new file
newly = set()


async def main():
    sem, done, failed = asyncio.Semaphore(int(__import__("os").environ.get("VOICE_JOBS", "12"))), [0], []

    async def one(p):
        path = audio / rel(p)
        if (only and p["lang"] not in only) or (path.exists() and path.stat().st_size > 0 and not force):
            return
        path.parent.mkdir(parents=True, exist_ok=True)
        voice, rate = VOICES[p["lang"]]
        async with sem:
            for attempt in range(15):  # the service drops about half the requests at random
                try:
                    tmp = path.with_suffix(".part")
                    await edge_tts.Communicate(p["t"], voice, rate=rate).save(str(tmp))
                    tmp.replace(path)
                    if trim(path):
                        newly.add(rel(p))
                    break
                except Exception as e:  # network hiccup or throttling: wait and retry
                    if attempt == 5:
                        print("retry:", p["t"], "->", type(e).__name__, str(e)[:100], flush=True)
                    if attempt == 14:
                        failed.append((p["t"], str(e)))
                    await asyncio.sleep(1 + attempt)
        done[0] += 1
        if done[0] % 100 == 0:
            print(f"  {done[0]} recorded", flush=True)

    await asyncio.gather(*(one(p) for p in phrases))
    for t, e in failed[:5]:
        print("FAILED:", t, "->", e)
    mapping = {f'{p["lang"]}|{p["k"]}': rel(p) for p in phrases if (audio / rel(p)).exists()}
    used = set(mapping.values())
    for f in audio.glob("*/*.mp3"):
        if f"{f.parent.name}/{f.name}" not in used:
            f.unlink()
    for f in audio.glob("**/*.part"):
        f.unlink()
    mark((done_set() | newly) & used)
    (audio / "phrases.js").write_text(
        "window.VOICE=" + json.dumps(mapping, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"{len(mapping)} of {len(phrases)} phrases ready, {done[0]} recorded, {len(failed)} failed")


asyncio.run(main())
