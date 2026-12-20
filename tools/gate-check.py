#!/usr/bin/env python3
"""Gate check before Paul says 'ขึ้นเกมได้' (team lead tool, 21 Dec 2026).
Usage: python3 tools/gate-check.py [--battle] [--quick]
Prints one PASS / FAIL / WARN line per check and exits 1 on any FAIL.
  --quick   skip the smoke test (slow)
  --battle  also run the battle regression tests (needs .qa-cache/three.min.js)
Checks: clean git + pushed, game built from game-src, smoke test, i18n placeholders,
third-party trade names, new parts listed in ORDER.txt and mentioned in CLAUDE.md, stray files."""
import subprocess, sys, re, os, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
res = []
def run(cmd, timeout=900):
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=timeout)
    return p.returncode, (p.stdout + p.stderr).strip()
def add(level, name, msg=''):
    res.append((level, name, msg)); print(f"{level:4} {name}" + (f" - {msg}" if msg else ''), flush=True)

# 1 git
c, o = run('git status --porcelain')
dirty = [l for l in o.splitlines() if not l.startswith('??')]
add('PASS' if not dirty else 'FAIL', 'git clean', f'{len(dirty)} changed files' if dirty else '')
run('git fetch -q')
c, o = run('git rev-list --left-right --count HEAD...@{u}')
a, b = (o.split() + ['0', '0'])[:2]
add('PASS' if (a, b) == ('0', '0') else 'FAIL', 'pushed and up to date', f'ahead {a}, behind {b}' if (a, b) != ('0', '0') else '')

# 2 build in step
c, o = run('python3 tools/gamekit.py status')
add('PASS' if c == 0 and 'changed' not in o.lower().replace('nothing', '') else 'WARN', 'game built from game-src', o.splitlines()[-1][:100] if o else '')

# 3 untracked scratch files
c, o = run('git status --porcelain')
stray = [l[3:] for l in o.splitlines() if l.startswith('??') and not re.search(r'__(t|qa-[a-z]+)\.html|__pycache__', l)]
add('PASS' if not stray else 'WARN', 'no stray untracked files', ', '.join(stray[:4]))

# 4 i18n placeholders
c, o = run('python3 tools/i18n/merge.py')
bad = re.findall(r'bad (\d+)', o)
add('PASS' if bad and all(x == '0' for x in bad) else 'FAIL', 'translations: placeholders match', 'bad=' + ','.join(bad) if bad else 'merge.py gave no result')
c, o = run('git status --porcelain lang part game-src/188-i18n-more.js')
add('PASS' if not o.strip() else 'WARN', 'translations merged and committed', 'run merge.py output is not committed' if o.strip() else '')

# 5 trade names in sources
names = r'Stardew|Animal Crossing|\bNook\b|HD-2D|Octopath|Eftpos|Pok[eé]mon|Zelda|Minecraft'
c, o = run(f"grep -rEIl '{names}' game-src --include=*.js --include=*.md --include=*.txt | grep -v MAP.md | head")
add('PASS' if not o.strip() else 'WARN', 'no third-party trade names in game-src', o.strip().replace('\n', ', ')[:120])

# 6 new parts in ORDER.txt and CLAUDE.md
c, o = run('git diff --name-only --diff-filter=A HEAD~10 HEAD -- game-src')
new_parts = [os.path.basename(f) for f in o.splitlines() if re.match(r'game-src/188-.*\.js$', f)]
order = open('game-src/ORDER.txt').read() if os.path.exists('game-src/ORDER.txt') else ''
claude = open('CLAUDE.md').read()
miss_o = [p for p in new_parts if p not in order]
miss_c = [p for p in new_parts if p.replace('.js', '') not in claude and p not in claude]
add('PASS' if not miss_o else 'FAIL', 'new parts listed in ORDER.txt', ', '.join(miss_o))
add('PASS' if not miss_c else 'WARN', 'new parts mentioned in CLAUDE.md', ', '.join(miss_c))

# 7 smoke
if '--quick' not in sys.argv:
    c, o = run('node tools/smoke.mjs play/index.html 40 /tmp/gate-shot.png', 600)
    add('PASS' if c == 0 and 'no page errors' in o else 'FAIL', 'smoke test (no page errors)', '' if c == 0 else o[-160:])
else:
    add('WARN', 'smoke test skipped (--quick)')

# 8 battle regression
if '--battle' in sys.argv:
    for t in ['save-matrix.mjs', 'save-tests2.mjs', 'save-tests3.mjs']:
        c, o = run(f'node tools/qa-battle/{t}', 900)
        add('PASS' if c == 0 else 'FAIL', 'battle: ' + t, '' if c == 0 else o[-160:])
    run('rm -f __qa-a.html __qa-b.html')
else:
    changed = run('git diff --name-only HEAD~10 HEAD')[1]
    if 'brewmaster/' in changed or 'qc_battle' in changed:
        add('WARN', 'battle files changed recently', 'run with --battle')

# 9 team board reminder (cannot read project docs from the repo)
add('WARN', 'team board log', 'add commit ids and checks to claude/quokka-cafe-team-board.md by hand')

fails = [r for r in res if r[0] == 'FAIL']
print(f"\n{len(res) - len(fails)} ok or warn, {len(fails)} FAIL")
sys.exit(1 if fails else 0)
