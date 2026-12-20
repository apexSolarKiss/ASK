"""Build the four trial views from one public ASK checkout. No network or private inputs."""
import hashlib
import json
import os
import re
import shutil
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

BASE = Path(__file__).resolve().parent
ASK = 'https://a-s-k.studio'
CFW = '/apex-solar-kiss/consciousness-free-will'
VIEWS = [CFW + suffix for suffix in ('', '/figures', '/map', '/relationships')]
ROUTES = {uri: uri + '/index.html' for uri in VIEWS}
ROUTES['/'] = ROUTES[CFW] = '/index.html'
NAME = 'Ceci n’est pas une simulation'
TITLE = NAME + ' // consciousness + free will'
TRIAL = 'https://simulation.a-s-k.studio'
CARD = '/identity/share.png'
CARD_ALT = f'A frosted ASK mark above the words {NAME}.'
ART = ['symbol-light.png', 'symbol-dark.png', 'wordmark-light.png', 'wordmark-dark.png']
IDENTITY = ['/identity/' + name for name in ART + ['opening.css', 'arrival.js']] + [CARD]
MARK = '''<a class="surface-mark" href="/" aria-label="Back to A-S-K.studio">
          <img class="surface-mark-light" src="/assets/logo-ASK-white.png" alt="" aria-hidden="true" width="2160" height="974">
          <img class="surface-mark-dark" src="/assets/logo-ASK-lavender-ASK.png" alt="" aria-hidden="true" width="2160" height="974">
        </a>'''
LEAF = ('<span>consciousness + free will</span> <span class="sep" aria-hidden="true">//</span> '
        '<span class="page" aria-current="page">conclusions</span>')


def layer(name, width, height):
    return '<span class="surface-identity-' + name + '">' + ''.join(
        f'<img class="surface-mark-{theme}" src="/identity/{name}-{theme}.png" '
        f'alt="" width="{width}" height="{height}">' for theme in ('light', 'dark')) + '</span>'


STAGE = f'''<div class="simulation-stage">
          <a class="surface-mark simulation-identity-mark" href="#reading"
             aria-label="Ceci n’est pas une simulation" data-surface-identity="expanded">
            {layer('symbol', 1840, 825)}
            {layer('wordmark', 1766, 112)}
          </a>
        </div>'''


def check(condition, detail):
    if not condition:
        raise ValueError(detail)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def hashes(files):
    return {name: sha(files[name]) for name in sorted(files)}


def one(pattern, text):
    matches = re.findall(pattern, text)
    check(len(matches) == 1, f'Expected one {pattern}, got {len(matches)}')
    return matches[0]


def transform(uri, source):
    doc = source.decode()
    changes = []

    def edit(old, new, count=1):
        nonlocal doc
        check(doc.count(old) == count, f'{uri} expected {count} of {old[:80]}')
        start = 0
        for _ in range(count):
            i = doc.index(old, start)
            changes.append((i, old, new))
            doc = doc[:i] + new + doc[i+len(old):]
            start = i + len(new)

    for marker in ('<head>', '</head>', '<body', '</body>', '</main>', '</html>',
                   '<nav class="surface-breadcrumb"', '<h1 class="surface-title">'):
        check(doc.count(marker) == 1, uri + ' ' + marker)
    check('name="robots"' not in doc and doc.count('rel="canonical"') == 1, uri)
    edit(f'<link rel="canonical" href="{ASK}{uri}">', '<meta name="robots" content="noindex">')
    # The two reading URLs share one object. Keep each companion's own destination.
    share_url = TRIAL + ('/' if uri == CFW else uri)
    edit(f'<meta property="og:url" content="{ASK}{uri}">',
         f'<meta property="og:site_name" content="{NAME}">\n  '
         f'<meta property="og:url" content="{share_url}">')
    edit(f'content="{ASK}{CFW}/social-preview-v4.png"', f'content="{TRIAL}{CARD}"', 2)
    edit('<meta property="og:image:alt" content="Consciousness + Free Will mind map // structured survey + ASK conclusion">',
         '<meta property="og:image:type" content="image/png">\n  '
         f'<meta property="og:image:alt" content="{CARD_ALT}">\n  '
         f'<meta name="twitter:image:alt" content="{CARD_ALT}">')
    if uri == CFW:
        edit('content="consciousness + free will // conclusions"', f'content="{TITLE}"', 2)
        check('id="reading"' not in doc, 'Duplicate reading')
        edit('<title>consciousness + free will // conclusions // A-S-K.studio</title>',
             f'<title>{TITLE}</title>')
        edit('</head>', '  <link rel="stylesheet" href="/identity/opening.css">\n</head>')
        edit('<div class="surface">', '<div class="surface" data-simulation-home>\n'
             '    <a class="simulation-skip" href="#reading">Skip to the reading</a>')
        edit(MARK, STAGE)
        edit(LEAF, '<span class="page" aria-current="page">simulation</span>')
        lede = one(r'<p class="surface-lede">([^<]+)</p>', doc)
        edit(f'<p class="surface-lede">{lede}</p>', '')
        edit('<main class="surface-payload">', f'''<main class="surface-payload" id="reading" tabindex="-1">
      <header class="doc-titled simulation-title">
        <h2 class="doc-title" lang="fr">Ceci n’est pas une simulation</h2>
        <p class="doc-section-title">consciousness + free will</p>
        <p class="surface-lede simulation-lede">{lede}</p>
      </header>''')
        atlas = f'<script src="{CFW}/atlas-data.public.js"></script>'
        edit(atlas, '<script src="/identity/arrival.js"></script>\n  ' + atlas)
    else:
        edit(f'href="{CFW}"', f'href="{CFW}#reading"', 2 if uri.endswith('/figures') else 4)
    for path in sorted(set(re.findall(r'href="(/|/apex-solar-kiss(?:/design)?/?)"', doc))):
        link = f'href="{path}"'
        edit(link, f'href="{ASK}{path}"', doc.count(link))

    # Undo each exact replacement at its position, including relocation of the lede.
    restored = doc
    for i, old, new in reversed(changes):
        check(restored.startswith(new, i), f'{uri} reversal at {i}')
        restored = restored[:i] + old + restored[i+len(new):]
    check(restored.encode() == source, uri + ' round trip')
    return doc.encode()


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('srcset', 'poster', 'srcdoc') or tag in ('iframe', 'embed', 'object', 'base'):
                raise ValueError(f'Review {tag} and its dependencies')
            if key not in ('href', 'src'):
                continue
            if tag == 'a' and value.startswith(('https://', 'http://', 'mailto:', '#')):
                continue
            check(value.startswith('/') and not value.startswith('//'), f'Unexpected {tag} {value}')
            self.paths.append(value)


def runtime_dependencies(files):
    # These two request paths are constructed at runtime, outside the HTML tags.
    reading = files[CFW + '/cfw-release.js'].decode()
    check(one(r'var figuresPath = "([^"]+)"', reading) == CFW + '/figures'
          and reading.count('fetch(figuresPath)') == 1, 'Figures import')
    loader = files[CFW + '/relationships/cfw-relationships.js'].decode()
    directory = one(r"const assets = '([^']+)'", loader)
    names = one(r"\[([^\]\n]+)\]\.map\(readJSON\)", loader)
    paths = [directory + item.strip().strip("'") for item in names.split(',')]
    check(loader.count('fetch(assets + file)') == 1 and len(paths) == 3
          and all(path.endswith('.json') and path in files for path in paths), repr(paths))
    return set(paths)


def render(root):
    project = root / 'simulation'
    allowed = (project / 'inputs.txt').read_text().splitlines()
    check(len(set(allowed)) == len(allowed), 'Repeated input')
    inputs, published = {}, {}
    for name in allowed + IDENTITY:
        check(name.startswith('/') and '..' not in name and '//' not in name, name)
        path = (project if name in IDENTITY else root) / name[1:]
        check(path.resolve() == path and path.is_file(), 'Missing or linked ' + name)
        data = path.read_bytes()
        check(data, name)
        if name in IDENTITY:
            published[name] = data
        else:
            inputs[name] = data
            if not name.endswith(('.html', '/social-preview-v4.png')):
                published[name] = data

    for uri in VIEWS:
        published[ROUTES[uri]] = transform(uri, inputs[uri + '/index.html'])
    reading = inputs[CFW + '/index.html'].decode()
    release = one(r'<span class="tag doc-label">release ([\d.]+)</span>', reading)
    generation = one(r'<span class="tag doc-label">family generation (v\d+)</span>', reading)
    start = '<div class="cfw-conclusions doc-flow">'
    check(reading.count(start) == 1, 'Missing or repeated reading')
    body = reading[reading.index(start):reading.index('</main>')].encode()
    check(body and published['/index.html'].count(body) == 1, 'Reading bytes')
    census = json.loads(inputs[CFW + '/relationships/census.json'])
    check(census['atlasSHA256'] == sha(inputs[CFW + '/atlas-data.public.js']), 'Atlas census')

    # Check browser-visible dependencies against the explicit public file list.
    seen = set(ROUTES.values())
    for name, data in published.items():
        if name.endswith('.html'):
            doc = data.decode()
            check('rel="canonical"' not in doc and doc.count('content="noindex"') == 1, name)
            links = References()
            links.feed(doc)
            links.close()
            refs = links.paths
            for key in ('og:image', 'twitter:image'):
                check(one(key + r'" content="([^"]+)"', doc) == TRIAL + CARD, name + ' ' + key)
            refs.append(CARD)
        elif name.endswith('.css'):
            refs = re.findall(r'''url\(['"]?([^'")]+)''', data.decode())
        else:
            continue
        for ref in refs:
            if ref.startswith(('data:', '#')):
                continue
            check(not urlsplit(ref).scheme and not urlsplit(ref).netloc, ref)
            path = urlsplit(urljoin(name, ref)).path
            key = ROUTES.get(path.rstrip('/') or '/', path)
            check(key in published, f'{name} unresolved {ref}')
            seen.add(key)
    runtime = runtime_dependencies(published)
    licenses = {'/fonts/Inter-OFL.txt', '/fonts/JetBrainsMono-OFL.txt'}
    check(set(published) == seen | runtime | licenses, repr(set(published) ^ (seen | runtime | licenses)))
    manifest = dict(release=release, family=generation, reading=sha(body), inputs=hashes(inputs),
                    published=hashes(published), routes=ROUTES)
    manifest['digest'] = sha(json.dumps(manifest['inputs'], sort_keys=True).encode())
    return inputs, published, manifest


if __name__ == '__main__':
    _, files, report = render(BASE.parent)
    with tempfile.TemporaryDirectory(dir=BASE) as tmp:
        for name, data in files.items():
            path = Path(tmp) / name[1:]
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
            check(path.read_bytes() == data, name)
        dest = BASE / 'dist'
        if dest.exists():
            shutil.rmtree(dest)
        Path(tmp).rename(dest)
    report['revision'] = os.getenv('VERCEL_GIT_COMMIT_SHA', 'local')
    print(json.dumps(report, sort_keys=True))
