#!/usr/bin/env python3
"""Prerozdelí správne odpovede v testoch (A–D) podľa pevného vzoru, aby sa nedali uhádnuť.

Použitie: python3 tools/balance-answers.py
- Záverečný test (js/content/quiz-data.js): vzor FINAL (18 otázok).
- Mini-kvízy v moduloch (m01..m08): vzor MINI (po moduloch).
- Otázky s `fixed: true` (napr. „Môžem to delegovať?“ s pevným poradím možností) sa nemenia.
Správna možnosť sa presunie na cieľové miesto, poradie ostatných možností sa zachová.
Skript je idempotentný: opakované spustenie dá rovnaký výsledok.
"""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FINAL = [2, 3, 1, 0, 2, 1, 3, 1, 0, 2, 1, 3, 0, 2, 0, 3, 1, 0]
MINI = {1: [2, 0], 2: [3, 1], 3: [0, 2, 1], 4: [3, 0], 5: [1, 3, 2], 6: [0, 2], 7: [3, 1, 0], 8: [2, 3, 1]}
PAT = re.compile(r'opts:\s*(\[.*?\]),\s*correct:\s*(\d+)', re.S)


def permute(opts, correct, target):
    right = opts[correct]
    rest = [o for i, o in enumerate(opts) if i != correct]
    rest.insert(min(target, len(rest)), right)
    return rest, target


def process(path, targets):
    s = path.read_text(encoding='utf-8')
    idx = {'i': 0}
    def repl(m):
        start = m.start()
        obj = s[max(s.rfind('{ t: "mq"', 0, start), s.rfind('{ id: "q', 0, start), s.rfind('{\n        t: "mq"', 0, start), 0):start]
        if 'fixed: true' in obj:
            return m.group(0)
        i = idx['i']; idx['i'] += 1
        opts = json.loads(re.sub(r',\s*\]$', ']', m.group(1).strip())); correct = int(m.group(2))
        assert 0 <= correct < len(opts)
        new, c = permute(opts, correct, targets[i])
        return 'opts: ' + json.dumps(new, ensure_ascii=False) + ', correct: ' + str(c)
    s2 = PAT.sub(repl, s)
    assert idx['i'] == len(targets), (path.name, idx['i'], len(targets))
    path.write_text(s2, encoding='utf-8')
    print(path.name, idx['i'], 'otázok')


process(ROOT / 'js/content/quiz-data.js', FINAL)
for n, t in MINI.items():
    process(ROOT / ('js/content/m0%d.js' % n), t)
