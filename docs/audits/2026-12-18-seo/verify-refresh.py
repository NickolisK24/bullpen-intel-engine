"""Exercise the real collector and production build in a disposable clean candidate checkout."""
import copy
import hashlib
import gzip
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
from urllib.parse import urlsplit, parse_qs
import xml.etree.ElementTree as ET

front, capture, output = map(lambda x:Path(x).resolve(),sys.argv[1:])
assert not subprocess.check_output(['git','status','--porcelain','--untracked-files=no'],cwd=front)
source = subprocess.check_output(['git','rev-parse','HEAD'],cwd=front,text=True).strip()
entries = (json.loads(gzip.decompress(capture.read_bytes())) if capture.is_file() else
           [json.loads(f.read_text()) for f in capture.glob('*.json')])
records = {r['path']:r for r in entries}
assert len(records)==802
hash_bytes = lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
inputs = ['research/search-inventory.json','src/generated/search-identities.json','public/sitemap.xml']
def inputs_hash(): return {path:hash_bytes(front/path) for path in inputs}
original = inputs_hash()
sea = front/'public/team/SEA/index.html'
sea_original = sea.read_bytes()
sys.path.insert(0,str(front.parent/'backend'))
from services.team_story_previews import build_team_story_preview, render_team_story_html
club = next(t for t in json.loads((front/inputs[0]).read_text())['teams'] if t['abbr']=='SEA')
team = dict(team_name=club['name'],team_abbreviation=club['abbr'],team_id=club['id'])
preview = build_team_story_preview(team,generated_at='2026-12-18T00:00:00+00:00')
assert preview['representation']=='withheld' and preview['snapshot_id'] is None
withheld_page = render_team_story_html(preview).encode()
mode = 'baseline'
calls = set()
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        record = records[self.path]
        status,body = record['status'],record['body']
        calls.add(self.path)
        if '/pitchers/716/appearances?' in self.path:
            if mode=='unavailable': status,body=503,{'error':'temporarily_unavailable'}
            if mode=='withdrawn': status,body=409,{'error':'official_source_refused'}
            if mode=='corrected':
                body=copy.deepcopy(body)
                body['appearances']=body['appearances'][1:]
        content=json.dumps(body).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(content)))
        self.end_headers()
        self.wfile.write(content)

class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical=[];self.meta={};self.schemas=[];self.schema=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a['href'])
        if tag=='meta':self.meta[a.get('property') or a.get('name')]=a.get('content')
        if tag=='script':self.schema=a.get('type')=='application/ld+json'
    def handle_data(self,data):
        if self.schema:self.schemas.append(json.loads(data))
    def handle_endtag(self,tag):
        if tag=='script':self.schema=False

def inspect_build(removed):
    dist=front/'dist'
    xml=(dist/'sitemap.xml').read_bytes()
    assert xml==(front/inputs[-1]).read_bytes()
    urls=[e.text for e in ET.fromstring(xml).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    assert len(urls)==len(set(urls))==716-2*removed
    inv=json.loads((front/inputs[0]).read_text())
    from_inventory={'https://baseballos.app'+p for p in ['/','/about','/dashboard','/bullpen','/search','/trust','/methodology','/how-to-read']}
    for t in inv['teams']:
        from_inventory.add('https://baseballos.app/history/team/'+t['abbr'])
        if not (removed and t['abbr']=='SEA'):
            from_inventory.add('https://baseballos.app/bullpen?view=board&team='+t['abbr'])
    from_inventory.update('https://baseballos.app/pitcher/'+str(p['id']) for p in inv['pitchers'])
    assert set(urls)==from_inventory
    for url in urls:
        u=urlsplit(url)
        if u.path.startswith('/pitcher/'): file='search-entry/pitcher-'+u.path.split('/')[-1]+'.html'
        elif u.path.startswith('/history/team/'):file='search-entry/archive-'+u.path.split('/')[-1]+'.html'
        elif u.query:file='search-entry/team-'+parse_qs(u.query)['team'][0]+'.html'
        elif u.path=='/':file='index.html'
        else:file='route-entry/'+u.path.strip('/')+'.html'
        head=Head();head.feed((dist/file).read_text())
        assert head.canonical==[url] and head.meta['og:url']==url and head.meta['og:title']==head.meta['twitter:title'] and head.meta['description']==head.meta['og:description']==head.meta['twitter:description'],url
        assert any(x.get('url')==url and x.get('name')==head.meta['og:title'] for x in head.schemas),url
    for name in ['pitcher-716','team-SEA']:
        for ext in ['json','html']:assert (dist/'search-entry'/(name+'.'+ext)).exists()!=removed
    assert ((dist/'search-entry/archive-NYY.json').read_text().find('"/pitcher/716"')>=0)!=removed
    if removed:
        assert {'id':716,'reason':'official_source_refused'} in inv['excluded']
        assert not any('"/pitcher/716"' in f.read_text() for f in (dist/'search-entry').glob('*.json'))
    else:
        groups=json.loads((dist/'search-entry/pitcher-716.json').read_text())['groups']
        games=[r['href'] for r in groups[0]['rows']]
        assert ('https://www.mlb.com/gameday/823505' in games)==(mode!='corrected')
        assert 'https://www.mlb.com/gameday/823509' in games
        html=(dist/'search-entry/pitcher-716.html').read_text()
        assert 'Fernando Cruz' in html and all(g in html for g in games)
    return dict(urls=len(urls),checkedHtml=len(urls),pitchers=len(inv['pitchers']),archives=len(inv['teams']),
                generatedFiles=len(list((dist/'search-entry').glob('*'))),hashes=inputs_hash())

server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
stages=['baseline','withdrawn','corrected','unavailable','restored']
try:
    for mode in stages:
        calls.clear()
        sea.write_bytes(withheld_page if mode=='withdrawn' else sea_original)
        previous=inputs_hash()
        previous_page=hash_bytes(front/'dist/search-entry/pitcher-716.html') if mode=='unavailable' else None
        cmd=subprocess.run(['node','scripts/refresh-search-inventory.mjs'],cwd=front,capture_output=True,text=True,
            env={**os.environ,'VITE_API_BASE_URL':'http://127.0.0.1:'+str(server.server_port)})
        if mode=='unavailable':
            assert cmd.returncode!=0 and 'HTTP 503' in cmd.stderr and inputs_hash()==previous and previous_page==hash_bytes(front/'dist/search-entry/pitcher-716.html')
            results.append(dict(scenario=mode,readerRequests=len(calls),refreshExit=cmd.returncode,previousInputsAndHtmlPreserved=True))
        else:
            if cmd.returncode:raise RuntimeError(cmd.stderr)
            test_log = output.with_suffix('.'+mode+'.tests.log')
            with test_log.open('w') as stream:
                subprocess.run(['npm','test'],cwd=front,stdout=stream,stderr=subprocess.STDOUT,check=True)
            import re
            tests = re.search(r'ℹ pass (\d+)',test_log.read_text())
            assert tests and 'ℹ fail 0' in test_log.read_text()
            subprocess.run(['npm','run','build'],cwd=front,check=True,stdout=subprocess.DEVNULL,env={**os.environ,'VITE_API_BASE_URL':'https://baseballos-api.onrender.com'})
            result=inspect_build(mode=='withdrawn')
            if mode in ['baseline','restored']:assert inputs_hash()==original
            results.append(dict(scenario=mode,readerRequests=len(calls),frontendTestsPassed=int(tests.group(1)),**result))
        print(mode,results[-1],flush=True)
        output.write_text(json.dumps(dict(source=source,results=results),indent=2)+'\n')
finally:
    server.shutdown()
    sea.write_bytes(sea_original)
