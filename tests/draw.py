# turn the pages saved by pages.js into PNGs. Needs weasyprint and pdftoppm.
# python3 tests/draw.py today,progress phone,desk [dark]
import os, sys, subprocess, re, logging
from concurrent.futures import ProcessPoolExecutor
logging.disable(logging.CRITICAL)
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'pages', '')
H = {'phone': (390, dict(today=1500, games=4300, progress=2600, you=1700, welcome=1150)), 'desk': (1240, dict(today=1100, games=2300, progress=1900, you=1250, welcome=1050))}

def media(s, w):
    # apply or drop width rules by hand, because the renderer goes by paper size
    out, i = '', 0
    for m in re.finditer(r'@media\((max-width):(\d+)px\)\{', s):
        d, j = 1, m.end()
        while d:
            d += {'{': 1, '}': -1}.get(s[j], 0)
            j += 1
        out += s[i:m.start()] + (s[m.end():j - 1] if w <= int(m[2]) else '')
        i = j
    return out + s[i:]

def one(a):
    from weasyprint import HTML, CSS
    name, dev, dark = a
    w, hs = H[dev]
    h = hs.get(name, 844 if dev == 'phone' else 800)
    s = open(P + name + '.html').read()
    s = s.replace('100dvh', f'{h}px')
    # resolve vh and svh by hand for a normal window height
    vh = 844 if dev == 'phone' else 800
    s = re.sub(r'(\d+)vh', lambda m: f'{int(m[1]) * vh / 100}px', s)
    s = media(s, w)
    s = s.replace('<button', '<div data-b').replace('</button>', '</div>').replace('class="ic"', 'class="ic" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"')
    s = re.sub(r'(?<![\w.#-])button', 'div[data-b]', s)
    if dark:
        s = s.replace('<html>', '<html data-theme="dark">')
    out = f'{P}{name}-{dev}' + ('-dark' if dark else '')
    HTML(string=s).write_pdf(out + '.pdf', stylesheets=[CSS(string=f'@page{{size:{w}px {h}px;margin:0}}')])
    subprocess.run(['pdftoppm', '-r', '96', '-png', '-singlefile', out + '.pdf', out], check=True)
    return out

if __name__ == '__main__':
    names = sys.argv[1].split(',')
    jobs = [(n, d, 'dark' in sys.argv[3:]) for n in names for d in sys.argv[2].split(',')]
    with ProcessPoolExecutor(6) as ex:
        for o in ex.map(one, jobs):
            print(o)
