"""The only libpq destination owned by CSS is a private, marked Unix socket."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess

import psycopg2

REVISION = '81b784e1965d1c81a4a1d0c12aaf2b12067873d4'
ROOT = Path(os.environ['CSS_ROOT']).resolve()
WRITER = Path(os.environ['CSS_WRITER']).resolve()
STATE = Path('/tmp') / f'bos-css-{os.getuid()}-{hashlib.sha256(str(ROOT).encode()).hexdigest()[:10]}'
HTTP_PORT = int(os.environ.get('CSS_HTTP_PORT', '5179'))
PORT = 5432
OWNER = 'postgres'
DATABASE = 'postgres'  # The role installer checks this name, even on a disposable cluster.


def revision(root):
    return subprocess.check_output(['git','-C',root,'rev-parse','HEAD'],text=True).strip()


def require_mode():
    if os.environ.get('CSS_MODE') != 'local' or revision(WRITER) != REVISION:
        raise ValueError('CSS requires explicit local mode and the pinned writer revision')
    if any((WRITER / path).exists() for path in ['.env','backend/.env','.flaskenv','backend/.flaskenv']):
        raise ValueError('Use a clean writer checkout without dotenv configuration')


def private():
    if STATE.is_symlink() or STATE.stat().st_uid != os.getuid() or STATE.stat().st_mode & 0o077:
        raise ValueError('CSS directory ownership or permissions differ')


def pg(name,*args, **kwargs):
    binary = str(Path(os.environ['CSS_PG_BIN'])/name) if os.environ['CSS_PG_BIN'] else shutil.which(name)
    if not binary: raise ValueError(f'{name} missing; set CSS_PG_BIN')
    return subprocess.run([binary,*args],check=True,**kwargs)


def configuration():
    require_mode()
    private()
    doc=json.loads((STATE/'identity.json').read_text())
    control=pg('pg_controldata',STATE/'pg',capture_output=True,text=True).stdout
    system=next(line.split(':')[1].strip() for line in control.splitlines() if line.startswith('Database system identifier:'))
    if (STATE/'identity.json').is_symlink(): raise ValueError('Refusing a linked identity marker')
    if system!=doc['cluster'] or doc['root']!=str(ROOT) or (STATE/'pg').is_symlink():
        raise ValueError('Disposable cluster identity mismatch')
    return doc


def connect(role=OWNER):
    configuration()
    c=psycopg2.connect(host=str(STATE),port=PORT,dbname=DATABASE,user=role,connect_timeout=3)
    with c,c.cursor() as cur:
        cur.execute("select inet_server_addr(),current_setting('listen_addresses'),current_database(),session_user")
        if cur.fetchone()!=(None,'',DATABASE,role):
            c.close()
            raise ValueError('CSS connection isolation check failed')
    return c


def url(role):
    from sqlalchemy import URL
    return URL.create('postgresql',username=role,host='localhost',database=DATABASE,
                      query=dict(host=str(STATE),port=str(PORT))).render_as_string(hide_password=False)


def deny_network(event,args):
    if event in ('socket.connect','socket.getaddrinfo','socket.sendto'):
        if event=='socket.getaddrinfo':
            if args[0] in ('127.0.0.1','localhost',None): return
        elif args[0].family==socket.AF_UNIX or isinstance(args[1],tuple) and args[1][0]=='127.0.0.1':
            return
        raise PermissionError('CSS denies outbound network access')


def initialize(seed,opening,days=14):
    require_mode()
    STATE.mkdir(mode=0o700,exist_ok=False)
    pg('initdb','-D',STATE/'pg','-U',OWNER,'-A','trust','--no-locale','--encoding=UTF8',stdout=subprocess.DEVNULL)
    control=pg('pg_controldata',STATE/'pg',capture_output=True,text=True).stdout
    system=next(x.split(':')[1].strip() for x in control.splitlines() if x.startswith('Database system identifier:'))
    (STATE/'identity.json').write_text(json.dumps(dict(cluster=system,root=str(ROOT),seed=seed,opening=str(opening),days=days)))
    pg('pg_ctl','-D',STATE/'pg','-l',STATE/'postgres.log','-o',
       f"-k {STATE} -p {PORT} -c listen_addresses='' -c unix_socket_permissions=0700",'-w','start')
    with connect() as c,c.cursor() as q:
        for role in ('anon','authenticated','service_role'):
            q.execute('create role '+role)
    env=dict(os.environ, DATABASE_URL=url(OWNER),TEST_DATABASE_URL=url(OWNER),DATABASE_MIGRATION_MODE='owner')
    import sys
    subprocess.run([sys.executable,'-m','scripts.database_migrations','startup'],cwd=WRITER/'backend',env=env,check=True)
    from sync_v3.handoff_admin import prepare
    with connect() as c,c.cursor() as q:
        prepare(q,REVISION)
        # Source acquisition has no product write or publication authority.
        q.execute('ALTER ROLE sync_v3_worker LOGIN')
        q.execute('ALTER ROLE baseballos_product_api LOGIN')
