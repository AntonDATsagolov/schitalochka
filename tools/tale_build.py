"""Build the day stories for the game: tale/<lang>.json from design/narrative.

    python3 tools/tale_build.py
ru: story-ru.md is the boy (Byte) text; girl-ru-fix.txt gives the girl (Giga) sentences.
Other languages: story-<lang>.md with the same days, {boy|girl} where the two differ.
Output per language: {"days": [{"t": title, "b": [paragraphs], "g": [paragraphs]}]}."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from tale_girl import days, sentences

ROOT = os.path.join(os.path.dirname(__file__), '..')
N = os.path.join(ROOT, 'design', 'narrative')

def fixes(path):
    out = {}
    for ln in open(path, encoding='utf-8'):
        m = re.match(r'^(\d+)\.(\d+): (.*)$', ln.rstrip('\n'))
        if m: out[(int(m[1]), int(m[2]))] = m[3]
    return out

def girl_ru(d, fx):
    k, paras = 0, []
    for par in d['paras']:
        out = []
        for s in sentences(par):
            k += 1
            out.append(fx.get((d['n'], k), s))
        paras.append(' '.join(out))
    return paras

ALT = re.compile(r'\{([^{}|]*)\|([^{}]*)\}')
def build(lang):
    src = os.path.join(N, f'story-{lang}.md')
    if not os.path.exists(src): return None
    D = days(src)
    fx = fixes(os.path.join(N, 'girl-ru-fix.txt')) if lang == 'ru' else {}
    out = []
    for d in D:
        if lang == 'ru': b, g = d['paras'], girl_ru(d, fx)
        else: b = [ALT.sub(r'\1', p) for p in d['paras']]; g = [ALT.sub(r'\2', p) for p in d['paras']]
        out.append({'t': d['title'], 'b': b, 'g': g})
    assert len(out) == 100, (lang, len(out))
    os.makedirs(os.path.join(ROOT, 'tale'), exist_ok=True)
    json.dump({'days': out}, open(os.path.join(ROOT, 'tale', f'{lang}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return out

def frames():
    L = {}
    for ln in open(os.path.join(N, 'frames.txt'), encoding='utf-8'):
        m = re.match(r'^(\d+): (.*)$', ln.strip())
        if m: L[int(m[1])] = [x.strip() for x in m[2].split(' / ')]
    assert sorted(L) == list(range(1, 101)), 'frames.txt must have days 1..100'
    for d, f in L.items(): assert len(f) == 6, (d, len(f))
    json.dump([L[d] for d in range(1, 101)], open(os.path.join(ROOT, 'tale', 'frames.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    frames()
    for lang in ['ru', 'kk', 'en', 'zh']:
        r = build(lang)
        if r: print(lang, sum(len(' '.join(d['b']).split()) for d in r), 'words')
    r = json.load(open(os.path.join(ROOT, 'tale', 'ru.json'), encoding='utf-8'))['days']
    for i, d in enumerate(r):
        for p in d['g']:
            for bad in re.findall(r'[^.!?]*\b(?:Байт\w*|сын\w*|внук\w*)\b[^.!?]*', p): print('LEFT', i + 1, bad.strip())
