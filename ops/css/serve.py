"""Loopback-only delivery of the existing frontend and read-only API."""
import os
from pathlib import Path
import subprocess
import sys

import local

READER = 'd8db042bc9282ffc6dd16ff15467c5cd7ef6b3c2'


def start(doc, verify=()):
    reader = Path(os.environ['CSS_READER']).resolve()
    if local.revision(reader) != READER or any((reader / p).exists() for p in ('.env','backend/.env')):
        raise ValueError('Expected the pinned, dotenv-free reader checkout')
    # A fresh interpreter keeps SQLAlchemy models and routes on the reader revision.
    subprocess.run([sys.executable,__file__,*verify],check=True,cwd=reader/'backend')


if __name__=='__main__':
    from datetime import date,timedelta
    from flask import Response,request,send_from_directory
    from freezegun import freeze_time
    from werkzeug.serving import run_simple
    local.require_mode()
    local.configuration()
    sys.addaudithook(local.deny_network)
    sys.path.insert(0,str(Path.cwd()))
    os.environ['PGOPTIONS']='-c default_transaction_read_only=on'
    from app import app
    from services.public_serving_authority import install_public_serving_authority
    app.config['TRUSTED_PUBLIC_SERVING_ENABLED']=True
    install_public_serving_authority(app)
    if len(sys.argv)>1:
        import json
        from sync_v3.staging_product_delivery import http_session
        from scripts.verify_public_sync_edition import verify
        _,morning,snapshot,sync_id,*review=sys.argv
        with freeze_time(morning+' 17:00',real_asyncio=True),http_session(app) as (session,base):
            binding=json.loads((local.STATE/'reviewed-generation.json').read_text()) if review else None
            observed=verify(session,base,int(snapshot),int(sync_id),binding)
        (local.STATE/'public-readback.json').write_text(json.dumps(observed,indent=2))
        sys.exit(0)
    from flask import Flask
    wrapper=Flask('css-static',static_folder=None)
    dist=local.ROOT/'frontend/dist'

    def represented_morning():
        clock=local.STATE/'morning'
        if clock.exists():
            return clock.read_text()
        identity=local.configuration()
        return str(date.fromisoformat(identity['opening'])+timedelta(days=identity.get('days',14)))

    @wrapper.route('/css-clock.js')
    def browser_clock():
        # Only the CSS wrapper inserts this script into the isolated page.
        stamp=represented_morning()+'T17:00:00Z'
        script="""{
          const original=Date;
          const instant=original.parse('%s');
          window.Date=new Proxy(original,{
            apply:()=>new original(instant).toString(),
            construct:(target,args)=>Reflect.construct(target,args.length?args:[instant]),
            get:(target,key)=>key==='now'?()=>instant:Reflect.get(target,key)
          });
        }""" % stamp
        return Response(script,mimetype='text/javascript')

    @wrapper.route('/',defaults={'path':''})
    @wrapper.route('/<path:path>')
    def frontend(path):
        target=(dist/path).resolve()
        if path and target.is_relative_to(dist) and target.is_file() and not path.endswith('.html'):
            return send_from_directory(dist,path)
        html=(dist/'index.html').read_text().replace('<head>', '<head><script src="/css-clock.js"></script>').replace('<body>', '<body><aside aria-label="Simulation">LOCAL SIMULATION · Fictional baseball data</aside>')
        return Response(html,mimetype='text/html')

    def dispatch(env,respond):
        from werkzeug.wrappers import Response as Reply
        if env.get('HTTP_HOST') not in (f'127.0.0.1:{local.HTTP_PORT}',f'localhost:{local.HTTP_PORT}') or env['REQUEST_METHOD'] not in ('GET','HEAD'):
            return Reply(status=403)(env,respond)
        if env['PATH_INFO'].startswith('/api/'):
            handler=app
        else:
            handler=wrapper
        def secure(status,headers,exc_info=None):
            headers.extend([('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-src 'none'; form-action 'none'; object-src 'none'"),('Cache-Control','no-store')])
            return respond(status,headers,exc_info)
        with freeze_time(represented_morning()+' 17:00'):
            return handler(env,secure)

    if not (dist/'index.html').exists():
        raise ValueError('Build the existing frontend first')
    run_simple('127.0.0.1',local.HTTP_PORT,dispatch,threaded=False)
