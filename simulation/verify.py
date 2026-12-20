"""Compare both publications with Git. Deployment identity is verified separately."""
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import build_opener, HTTPRedirectHandler

from build import ASK, BASE, CFW, IDENTITY, ROUTES, VIEWS, check, render, sha

TRIAL = 'https://simulation.a-s-k.studio'
REPOSITORY = 'https://github.com/apexSolarKiss/ASK.git'


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def get(url):
    try:
        with build_opener(NoRedirect).open(url, timeout=15) as r:
            return r.status, r.headers, r.read()
    except HTTPError as e:
        return e.code, e.headers, b''


def git(*args):
    return subprocess.check_output(['git', '-C', str(BASE.parent), *args])


def check_main(anchor):
    # The runner's checkout and origin/main can both stay frozen while GitHub advances.
    ref = 'refs/heads/main'
    result = subprocess.check_output(
        ['git', '-c', 'credential.helper=', '-c', 'http.extraHeader=', '-c', 'http.followRedirects=false',
         'ls-remote', '--exit-code', '--refs', REPOSITORY, ref],
        env={**os.environ, 'GIT_TERMINAL_PROMPT': '0'}, timeout=20,
    ).decode().splitlines()
    check(result == [f'{anchor}\t{ref}'],
          f'Public main no longer matches checkout {anchor}. Verify the latest main.')
    check(git('rev-parse', 'HEAD').decode().strip() == anchor, 'Checkout changed during verification')


def expected(revision):
    # Never execute a rollback revision or use a different renderer for its data.
    for name in ('build.py', 'vercel.json'):
        check(git('show', revision + ':simulation/' + name) == (BASE / name).read_bytes(),
              f'Incompatible simulation/{name} at {revision}. Review the release before retrying.')
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp).resolve()
        files = (BASE / 'inputs.txt').read_text().splitlines()
        for key in files + ['/simulation/inputs.txt'] + ['/simulation' + name for name in IDENTITY]:
            path = root / key[1:]
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(git('show', revision + ':' + key[1:]))
            if key == '/simulation/inputs.txt':
                check(path.read_bytes() == (BASE / 'inputs.txt').read_bytes(),
                      'Changed trial inventory requires review')
        return render(root)


def verify_one(request, fetch):
    site, path, expected_bytes = request
    status, headers, data = fetch(site + path)
    if expected_bytes is None:
        check(status == 404, f'{site}{path} leak check HTTP {status}')
    else:
        check(status == 200, f'{site}{path} HTTP {status}')
        if site == TRIAL or path in VIEWS:
            robots = [v.lower() for k, v in headers.items() if k.lower() == 'x-robots-tag']
            if site == TRIAL:
                # A crawler-specific directive cannot protect the trial for every crawler.
                check(any(v.strip() == 'noindex' for h in robots if ':' not in h for v in h.split(',')),
                      f'{site}{path} requires an unqualified noindex')
            else:
                check(not re.search(r'\b(noindex|none)\b', ', '.join(robots)), f'{site}{path} blocked by header')
        check(data == expected_bytes, f'{site}{path} expected {sha(expected_bytes)} received {sha(data)}')
    return (site + path, status, sha(data) if expected_bytes is not None else None)


def intended(head):
    """Use the trusted main checkout for every trigger, including status and scheduled runs."""
    pin = os.getenv('SIMULATION_ROLLBACK', '')
    if not pin:
        return head, 'CURRENT'
    # A rollback must explicitly name this main, an earlier release and its activation
    # time (Unix seconds). A new main or 24 hours invalidates the exception.
    match = re.fullmatch(r'([0-9a-f]{40}):([0-9a-f]{40}):([0-9]{10})', pin)
    check(match, 'Malformed rollback pin')
    anchor, target, issued = match.groups()
    check(anchor == head and target != head, 'Rollback does not apply to current main')
    check(0 <= time.time() - int(issued) < 86400, 'Rollback outside its 24-hour window')
    check(git('cat-file', '-t', target).strip() == b'commit', 'Rollback must name a commit')
    git('merge-base', '--is-ancestor', target, head)
    return target, 'ROLLBACK'


def compare(canonical, mirror, fetch):
    requests = [(ASK, path.removesuffix('/index.html'), value) for path, value in canonical.items()]
    requests += [(TRIAL, path, value) for path, value in mirror.items() if not path.endswith('.html')]
    requests += [(TRIAL, path, mirror[name]) for path, name in ROUTES.items()]
    requests += [(ASK, path, None) for path in ('/simulation/build.py', '/simulation/identity/symbol-light.png',
                                               '/identity/opening.css', '/simulation/inputs.txt',
                                               '/.github/workflows/cfw-delivery.yml')]
    requests += [(TRIAL, path, None) for path in ('/apex-solar-kiss', '/asymptotic-system-key',
                                                 '/simulation/build.py', '/inputs.txt')]
    with ThreadPoolExecutor(5) as pool:
        receipts = list(pool.map(lambda req: verify_one(req, fetch), requests))
    for site in (ASK, TRIAL):
        for legacy in ('guides', 'diagrams'):
            url = site + CFW + '/' + legacy
            code, headers, _ = fetch(url)
            locations = [v for k, v in headers.items() if k.lower() == 'location']
            check(code == 308 and locations in ([CFW + '/figures'], [site + CFW + '/figures']),
                  'Unexpected redirect ' + url)
            # The edge can omit robots headers on redirects. Require the exact
            # destination and its independently verified page on the same host.
            check(any(link == site + CFW + '/figures' and status == 200
                      for link, status, _ in receipts), 'Unverified redirect destination ' + url)
    return receipts


def run(fetch):
    check(os.getenv('DELIVERY_STATE') not in ('failure', 'error'),
          'Production reported a failed deployment. Inspect the release even if old bytes still match.')
    anchor = git('rev-parse', 'HEAD').decode().strip()
    revision, mode = intended(anchor)
    canonical, mirror, release = expected(revision)
    label = f"{mode} {revision} digest {release['digest']}"
    print('Intended release', label, flush=True)

    # Retry only delivery problems. Never refresh the checkout or switch releases mid-run.
    deadline = time.monotonic() + 180
    while True:
        check_main(anchor)
        check(intended(anchor) == (revision, mode), 'Intended release changed before comparison')
        try:
            receipts = compare(canonical, mirror, fetch)
        except (OSError, HTTPException, ValueError) as error:
            print('Delivery check failed:', error, flush=True)
            check_main(anchor)
            if time.monotonic() >= deadline:
                raise
            time.sleep(20)
            continue
        print(json.dumps(receipts))
        check_main(anchor)
        check(intended(anchor) == (revision, mode), 'Intended release changed during verification')
        return (f"{label}. Verified {len(receipts)} responses and four redirects. "
                f"Release {release['release']} {release['family']}.")


def main():
    try:
        result = run(get)
        verdict = 'VERIFIED ROLLBACK' if result.startswith('ROLLBACK ') else 'PASS'
    except Exception as error:
        result = f'ASK release owner // check the intended release and both publications. {error}'
        verdict = 'INVESTIGATE'
    report = f'## CFW content // {verdict}\n\n{result}\n\nDeployment identity was not checked.'
    print(report)
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as summary:
            print(report, file=summary)
    return 1 if verdict == 'INVESTIGATE' else 0


if __name__ == '__main__':
    sys.exit(main())
