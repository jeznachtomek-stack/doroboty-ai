#!/usr/bin/env python3
"""Sprawdza pliki ekranu pod kątem reguł stylu DoRoboty „Noc w Miami ’86”.

Użycie:  python3 check_style.py <plik-lub-folder> [...]
Sprawdza .html .css .scss .jsx .tsx .vue .svelte. Pomija tokens.css skilla.
Wynik: lista ostrzeżeń z numerem linii. Kod wyjścia 1, gdy są BŁĘDY (nie ostrzeżenia).
To filtr na oczywiste odstępstwa, nie zastępuje porównania wizualnego.
"""
import re
import sys
from pathlib import Path

ALLOWED_HEX = {
    # tokeny z landingu
    '120a2a', '1d1240', '2a1858', '07040f', 'fff0f7', 'c9b8e8', 'ffe3f2',
    'ff3ea5', '2de2ff', 'ffb020', 'ffe14d', '3dffa2', 'b07cff', 'ffb6dd',
    # stany (nowe)
    '8ccb4d', 'ff9f43', 'ff6b5b',
    # biel / czerń techniczne
    'fff', 'ffffff', '000', '000000',
}
ALLOWED_RGB = {  # (r,g,b) dla rgba z przezroczystością
    (18, 10, 42), (29, 18, 64), (7, 4, 15), (255, 240, 247), (255, 62, 165), (45, 226, 255),
    (255, 255, 255), (0, 0, 0), (255, 225, 77),
}
ALLOWED_FONTS = {
    'archivo', 'instrument sans', 'jetbrains mono', 'yellowtail', 'arial narrow', 'brush script mt',
    'system-ui', '-apple-system', 'segoe ui', 'sans-serif', 'serif', 'monospace', 'ui-monospace',
    'sf mono', 'menlo', 'cursive', 'inherit', 'initial', 'unset',
}
# gdzie wolno pochylenie i poświatę
GLOW_SKEW_OK = re.compile(r'dr-page-title|dr-btn--primary|dr-primary|dr-num|dr-brand|dr-nav\b|:focus|focus-visible|neon|page-title|primary|\bh1\b|brand|strona g[łl][óo]wna', re.I)
EXT = {'.html', '.htm', '.css', '.scss', '.jsx', '.tsx', '.vue', '.svelte', '.js', '.ts'}

hex_re = re.compile(r'#([0-9a-fA-F]{3,8})\b')
rgb_re = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)')
font_re = re.compile(r'font-family\s*:\s*([^;}{]+)', re.I)
skew_re = re.compile(r'skew[XY]?\s*\(', re.I)
glow_re = re.compile(r'(box-shadow|text-shadow|filter)\s*:[^;]*\b0\s+0\s+(\d+)px', re.I)
cat_status_re = re.compile(r'(success|error|warning|status|sukces|b[łl][ąa]d|ostrze)', re.I)
cat_var_re = re.compile(r'--(dr-)?(build|apply|lead)\b|#(ffe14d|3dffa2|b07cff)', re.I)
primary_re = re.compile(r'dr-btn--primary')


def files(args):
    for a in args:
        p = Path(a)
        if p.is_dir():
            for f in p.rglob('*'):
                if f.suffix in EXT and 'node_modules' not in f.parts and f.name != 'tokens.css':
                    yield f
        elif p.suffix in EXT and p.name != 'tokens.css':
            yield p


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    errors = warnings = 0
    for f in files(argv):
        text = f.read_text(encoding='utf-8', errors='replace')
        lines = text.splitlines()
        context = ''  # ostatni selektor CSS albo atrybut class, do oceny glow/skew
        for i, line in enumerate(lines, 1):
            m = (re.search(r'^\s*([^{}@;/*][^{};]*)\{\s*$', line) or re.search(r'([.#][\w-][^{]*)\{', line)
                 or re.search(r'class(Name)?="([^"]+)"', line))
            if m:
                context = m.group(0)
            for h in hex_re.findall(line):
                if h.lower() not in ALLOWED_HEX and not re.match(r'^[0-9]+$', h):
                    print(f'{f}:{i}: OSTRZEŻENIE kolor spoza palety #{h}')
                    warnings += 1
            for r, g, b in rgb_re.findall(line):
                if (int(r), int(g), int(b)) not in ALLOWED_RGB:
                    print(f'{f}:{i}: OSTRZEŻENIE kolor spoza palety rgb({r},{g},{b})')
                    warnings += 1
            for fam in font_re.findall(line):
                if 'var(' in fam:
                    continue
                for name in fam.split(','):
                    n = name.strip().strip('\'"').lower()
                    if n and n not in ALLOWED_FONTS:
                        print(f'{f}:{i}: BŁĄD font spoza systemu: {name.strip()}')
                        errors += 1
            if skew_re.search(line) and not GLOW_SKEW_OK.search(context + line):
                print(f'{f}:{i}: BŁĄD pochylenie poza tytułem strony / dużą liczbą / przyciskiem głównym ({context.strip()[:60]})')
                errors += 1
            gm = glow_re.search(line)
            if gm and int(gm.group(2)) >= 8 and not GLOW_SKEW_OK.search(context + line):
                print(f'{f}:{i}: BŁĄD poświata poza dozwolonymi miejscami ({context.strip()[:60]})')
                errors += 1
            if cat_var_re.search(line) and cat_status_re.search(context + line):
                print(f'{f}:{i}: BŁĄD kolor kategorii użyty jako stan')
                errors += 1
        if f.suffix in {'.html', '.htm'}:
            n = len(primary_re.findall(text))
            if n > 1:
                print(f'{f}: OSTRZEŻENIE {n} przyciski główne w jednym pliku; w widoku ma być widoczny jeden (sprawdź, czy są w różnych stanach)')
                warnings += 1
    print(f'\nBłędy: {errors} · Ostrzeżenia: {warnings}')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
