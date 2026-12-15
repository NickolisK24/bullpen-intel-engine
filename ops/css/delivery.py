"""Drive the existing local-role projection and publication rehearsal entry points."""
from contextlib import closing, ExitStack
from datetime import timedelta
import json
import os
from unittest.mock import patch

from freezegun import freeze_time
from sqlalchemy.engine import make_url
import local
from handoff import application


def publish(season, morning, report):
    from services.mlb_api import MLBApiClient
    from services.dashboard_snapshot import run_post_commit_snapshot_publication
    from models.dashboard_snapshot import DashboardSnapshot
    from utils.db import db
    from sync_v3 import runtime_binding as roles, staging_product_delivery as delivery
    from sync_v3 import render_staging, staging_reader, staging_projector as projector
    from sync_v3.generation import build_batch
    day = morning - timedelta(days=1)
    pin = (local.STATE/'predecessor.json').read_text()
    with ExitStack() as stack:
        stack.enter_context(freeze_time(f'{morning} 17:00', real_asyncio=True))
        stack.enter_context(patch.dict(os.environ, STAGING_LEGACY_PREDECESSOR=pin,
                    STAGING_CYCLE_STARTED_AT=f'{morning}T16:00:00Z'))
        for module, attr, replace in [
            (roles,'PROJECT',roles.ORIGINAL_PROJECT),
            (roles,'ORIGINAL_CLUSTER',local.configuration()['cluster']),
            (roles,'production_url',lambda role,password: make_url(local.url(role))),
            (delivery,'private_app',lambda password,*,user,**kwargs: application(user)),
            (MLBApiClient,'_get',lambda self,endpoint,params=None,**kwargs: season.fetch(endpoint,params or {},morning))
        ]:
            stack.enter_context(patch.object(module,attr,replace))
        report_mismatch=delivery.report_state_differences
        def record_mismatch(snapshot,binding,password,user):
            frozen=snapshot.payload['trusted_team_boards']['frozen_team_state_by_team_id']
            report['frozen_state_mismatches']={club:dict(expected=row['state'],observed=frozen[club]['value'])
                for club,row in binding['teams'].items() if row['state']!=frozen[club]['value']}
            return report_mismatch(snapshot,binding,password,user)
        stack.enter_context(patch.object(delivery,'report_state_differences',record_mismatch))
        for module, attr in [(projector,'_connect'),(delivery,'connect'),(render_staging,'connect'),(staging_reader,'_connect')]:
            stack.enter_context(patch.object(module,attr,lambda role,password: local.connect(role)))
        with closing(local.connect(roles.WORKER)) as worker:
            for attempt in range(3):
                for batch_number in range(150):
                    batch=build_batch(worker,day,100,as_of=morning)
                    if batch['processed'] and batch['before']==batch['after']:
                        raise ValueError(f'Candidate generation cannot advance: {batch["after"]}')
                    if not batch['processed']: break
                else: raise ValueError('Generation did not converge')
                digest=batch['after']
                projector.project_dated_schedules(None,None,digest)
                for _ in range(65):
                    progress=projector.recover_boards(None,None,digest,competition_day=morning,competitive=True)
                    if progress.get('completed_clubs')==len(season.clubs): break
                try:
                    reviewed=delivery.source_receipt(None,digest,roles.PUBLISHER)
                    break
                except delivery.ReviewedGenerationAdvanced:
                    if attempt==2: raise
        publisher=application(roles.PUBLISHER)
        publisher.config['SHARE_ARTIFACT_AUTOGENERATION_ENABLED']=True
        with publisher.app_context():
            snapshot,created=delivery.publish(reviewed,None,user=roles.PUBLISHER,source_user=roles.PUBLISHER)
            if created: run_post_commit_snapshot_publication(db.session.get(DashboardSnapshot,snapshot))
            row=db.session.get(DashboardSnapshot,snapshot)
            report['publication']=dict(snapshot=snapshot,sync=row.sync_run_id,created=created,generation=digest)
        (local.STATE/'reviewed-generation.json').write_text(json.dumps(reviewed,sort_keys=True,default=str))
        from serve import start
        start(local.configuration(),(str(morning),str(snapshot),str(report['publication']['sync']),'reviewed'))
        report['public_readback']=json.loads((local.STATE/'public-readback.json').read_text())
