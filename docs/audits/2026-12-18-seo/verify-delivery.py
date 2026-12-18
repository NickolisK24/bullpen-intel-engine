"""Verify edition bytes, alias attribution, error states and protected-host HTML."""
import concurrent.futures
import hashlib
import json
import os
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import parse_qs, urljoin, urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener

origin, output = sys.argv[1:]
root = Path(__file__).resolve().parents[3]
cookie = os.environ.get('SEO_PREVIEW_COOKIE', '')
if cookie and not urlparse(origin).hostname.endswith('.vercel.app'):
    raise ValueError('Session must be scoped to a Vercel staging host')

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonicals = []

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if tag == 'meta':
            self.meta[attrs.get('name') or attrs.get('property')] = attrs.get('content')
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonicals.append(attrs.get('href'))

def get(path):
    request = Request(origin + path, headers={'Cookie': cookie} if cookie else {})
    try:
        response = build_opener(NoRedirect()).open(request, timeout=30)
    except HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()

inventory = json.loads((root / 'frontend/research/search-inventory.json').read_text())
paths = sorted({pub['href'] for team in inventory['teams'] for pub in team['editions']})
def check_edition(path):
    status, headers, body = get(path)
    # Hosting may normalize a clean static URL before serving its immutable bytes.
    if status in (301, 308) and urljoin(origin, headers['Location']) == origin + path + '/':
        status, headers, body = get(path + '/')
    source = (root / ('frontend/public' + path) / 'index.html').read_bytes()
    return dict(path=path, status=status, served=hashlib.sha256(body).hexdigest(),
                published=hashlib.sha256(source).hexdigest(), passed=status == 200 and body == source)

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    editions = list(pool.map(check_edition, paths))
controls = []
board = '/bullpen?view=board&team=SEA'
for path, expected in [('/team/SEA?utm_source=edition',308),('/history/team/SEA?season=2025',200),
                       ('/pitcher/716?tab=workload&workThrough=2026-08-25',200),
                       ('/pitcher/123/malformed',404),('/history/team/SEA?season=unknown',404),
                       ('/pitcher/42',200),('/stories',200),('/signin',200),('/admin/product-intelligence',200),
                       (board+'&team=SEA',200),(board,200),('/og/baseballos-card.png',200)]:
    status, headers, body = get(path)
    head = Metadata()
    if 'html' in headers.get('Content-Type',''):
        head.feed(body.decode())
    passed = status == expected
    loc = headers.get('Location')
    if path.startswith('/team/'):
        destination = urlparse(urljoin(origin, loc or ''))
        passed &= destination.netloc == urlparse(origin).netloc and destination.path == '/bullpen' and parse_qs(destination.query) == dict(view=['board'],team=['SEA'],source=['share'],utm_source=['edition'])
    if path in ('/pitcher/42', '/stories', '/signin', '/admin/product-intelligence', board+'&team=SEA'):
        passed &= 'noindex' in (head.meta.get('robots') or '').lower() or 'noindex, follow' in headers.get('X-Robots-Tag','').lower()
    if path == '/history/team/SEA?season=2025':
        passed &= not head.canonicals and 'noindex' in headers.get('X-Robots-Tag','') and b'published-research-data' not in body
    if path == board:
        passed &= head.canonicals == ['https://baseballos.app'+board] and head.meta.get('og:image') == head.meta.get('twitter:image') == 'https://baseballos.app/og/baseballos-card.png'
    if path.endswith('.png'):
        passed &= body.startswith(b'\x89PNG\r\n\x1a\n')
    controls.append(dict(path=path,status=status,location=loc,canonical=head.canonicals,robots=head.meta.get('robots'),
                         robotsHeader=headers.get('X-Robots-Tag'),passed=bool(passed)))
def check_withheld(person):
    path = '/pitcher/' + str(person['id'])
    status, headers, body = get(path)
    head = Metadata()
    head.feed(body.decode())
    header = headers.get('X-Robots-Tag','').lower()
    app_noindex = 'noindex' in (head.meta.get('robots') or '') or (
        'noindex' in header and not (origin.endswith('.vercel.app') and header == 'noindex'))
    return dict(path=path, status=status, robotsHeader=header, canonical=head.canonicals,
                passed=status == 200 and app_noindex and not head.canonicals)

def check_team_alias(team):
    abbr = team['abbr']
    path = '/team/' + abbr + '?utm_source=edition&source=share'
    status, headers, body = get(path)
    destination = urlparse(urljoin(origin, headers.get('Location','')))
    passed = (status == 308 and destination.netloc == urlparse(origin).netloc
              and destination.path == '/bullpen' and parse_qs(destination.query) ==
              dict(view=['board'],team=[abbr],source=['share'],utm_source=['edition']))
    return dict(path=path,status=status,location=headers.get('Location'),passed=passed)

with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    excluded = list(pool.map(check_withheld, inventory['excluded']))
    aliases = list(pool.map(check_team_alias, inventory['teams']))
result = dict(origin=origin, editions=editions, controls=controls, excluded=excluded, aliases=aliases,
              passed=all(r['passed'] for r in editions + controls + excluded + aliases))
Path(output).write_text(json.dumps(result,indent=2)+'\n')
sys.exit(0 if result['passed'] else 1)
