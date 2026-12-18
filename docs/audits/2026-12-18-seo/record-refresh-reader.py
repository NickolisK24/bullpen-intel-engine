"""Capture the public inputs consumed by the frozen publication collector."""
import concurrent.futures as futures
import hashlib
import json
import pathlib
import sys
import time
import urllib.error
import urllib.request

target = pathlib.Path(sys.argv[1])
target.mkdir(parents=True, exist_ok=True)
teams = 'ATH ATL AZ BAL BOS CHC CIN CLE COL CWS DET HOU KC LAA LAD MIA MIL MIN NYM NYY PHI PIT SD SEA SF STL TB TEX TOR WSH'.split()
prefix = '/api/bullpen/'

def fetch(path):
    for attempt in range(3):
        try:
            with urllib.request.urlopen('https://baseballos-api.onrender.com'+path, timeout=45) as response:
                status, body = response.status, response.read()
            break
        except urllib.error.HTTPError as exc:
            if exc.code == 409:
                status, body = exc.code, exc.read()
                break
            if attempt == 2 or exc.code < 500:
                raise
        except OSError:
            if attempt == 2:
                raise
        time.sleep(1 + attempt)
    payload = json.loads(body)
    record = dict(path=path, status=status, body=payload, wire_sha256=hashlib.sha256(body).hexdigest())
    (target / (hashlib.sha256(path.encode()).hexdigest()+'.json')).write_text(json.dumps(record))
    return payload

with futures.ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(fetch,[prefix+'teams/'+t+'/history/research?season=2026' for t in teams]))
    trends = list(pool.map(fetch,[prefix+'teams/'+t+'/history/research?season=2026&view=trends' for t in teams]))
    ids = sorted({row['id'] for result in trends for row in result['pitchers']})
    list(pool.map(fetch,[prefix+'pitchers/'+str(i)+'/appearances?season=2026&scope=relief&limit=5' for i in ids]))
fetch(prefix+'stories')
print(len(teams),'archives;',len(ids),'contributor ledgers',flush=True)
