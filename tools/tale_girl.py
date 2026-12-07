"""Girl (Giga) version of the Russian story: proposes feminine forms for every sentence.

    venv/bin/python tools/tale_girl.py propose  -> scratch list of sentences with proposed changes
The proposals are reviewed by hand; tools/tale_build.py applies them with the fixes in
design/narrative/girl-ru-fix.txt (lines "day.sentence: full girl sentence" or "day.sentence: =" to keep)."""
import re, sys, json
M = None  # pymorphy3, loaded only for 'propose'
NAME = {'Байт': 'Гига', 'Байта': 'Гиги', 'Байту': 'Гиге', 'Байтом': 'Гигой', 'Байте': 'Гиге'}
WORDS = {'он': 'она', 'Он': 'Она', 'его': 'её', 'Его': 'Её', 'ему': 'ей', 'Ему': 'Ей', 'него': 'неё', 'нему': 'ней',
         'нём': 'ней', 'ним': 'ней', 'сын': 'дочь', 'сына': 'дочь', 'сыну': 'дочке', 'сынок': 'доченька', 'Сынок': 'Доченька',
         'сыночек': 'доченька', 'Сыночек': 'Доченька', 'внук': 'внучка', 'внука': 'внучку', 'внуку': 'внучке',
         'котик': 'кошечка', 'Котик': 'Кошечка', 'котика': 'кошечку', 'котику': 'кошечке', 'котиком': 'кошечкой',
         'герой': 'героиня', 'умник': 'умница', 'сам': 'сама', 'один': 'одна', 'готов': 'готова', 'рад': 'рада', 'должен': 'должна'}

def days(path):
    s = open(path, encoding='utf-8').read()
    parts = re.split(r'^### День (\d+)\. (.*)$', s, flags=re.M)
    out = []
    for i in range(1, len(parts), 3):
        body, pics = (parts[i + 2].split('*Картинки:') + [''])[:2]
        body = re.split(r'^---$|^## ', body, flags=re.M)[0].strip()
        pics = [p.strip(' .*\n') for p in pics.split('*')[0].split('→')] if pics else []
        out.append({'n': int(parts[i]), 'title': parts[i + 1].strip(), 'paras': [p.strip() for p in body.split('\n\n') if p.strip()], 'pics': pics})
    return out

SENT = re.compile(r'.+?(?:[.!?…]+[»"]?(?=\s|$)|$)', re.S)
def sentences(par): return [x.strip() for x in SENT.findall(par) if x.strip()]

def fem(word):
    if word in NAME: return NAME[word]
    if word in WORDS: return WORDS[word]
    global M
    if M is None:
        import pymorphy3; M = pymorphy3.MorphAnalyzer()
    low = word.lower()
    for p in M.parse(low)[:1]:
        t = p.tag
        if 'masc' in t and 'sing' in t and (('VERB' in t and 'past' in t) or 'ADJS' in t or 'PRTS' in t):
            f = p.inflect({'femn'})
            if f: return f.word if word[0].islower() else f.word.capitalize()
    return None

def propose(sent):
    changed = False
    def rep(m):
        nonlocal changed
        f = fem(m.group(0))
        if f and f != m.group(0): changed = True; return '[' + f + ']'
        return m.group(0)
    s = re.sub(r'[А-Яа-яЁё]+', rep, sent)
    return s if changed else None

if __name__ == '__main__' and sys.argv[1:] == ['propose']:
    for d in days('design/narrative/story-ru.md'):
        k = 0
        for par in d['paras']:
            for s in sentences(par):
                k += 1
                p = propose(s)
                if p: print(f"{d['n']}.{k}: {p}")
