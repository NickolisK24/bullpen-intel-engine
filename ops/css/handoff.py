"""Create one prior-season synthetic predecessor with the existing Mode B test fixture."""
import json
import os
from contextlib import closing
from datetime import date, timedelta
from freezegun import freeze_time
from flask import Flask
from sqlalchemy import text
import local


def application(role):
    from utils.db import db
    from services.public_serving_authority import install_public_serving_authority
    a=Flask('css-'+role)
    a.config.update(TESTING=True,SQLALCHEMY_DATABASE_URI=local.url(role),SECRET_KEY='local-css',
                    TRUSTED_PUBLIC_SERVING_ENABLED=True,TEAM_STATE_PUBLICATION_PROOF_REQUIRED=True)
    db.init_app(a)
    install_public_serving_authority(a)
    return a


def bootstrap(opening):
    from sync_v3.handoff_admin import LEGACY,API,transition
    from sync_v3 import runtime_binding as binding,expired_predecessor as expired
    from services import dashboard_snapshot,public_serving_authority
    from services.tonight_read_model import generate_tonight_v1_for_snapshot
    from scripts.daily_publication_memory_harness import _seed
    from tests.test_daily_publication_memory import SMALL_SHAPE
    from tests.expired_rollback_fixture import qualify,public_session
    from models.sync_run import SyncRun
    from models.pitcher import Pitcher
    from services.mlb_club_directory import MLB_CLUBS
    from utils.db import db
    from utils.time import utc_now_naive
    from app import app
    app.config['TRUSTED_PUBLIC_SERVING_ENABLED']=True
    public_serving_authority.install_public_serving_authority(app)
    old=date(opening.year-1,10,28)
    offseason=old+timedelta(days=31)
    admin=application(local.OWNER)
    with freeze_time(f'{old} 17:00:00',real_asyncio=True),admin.app_context():
        _seed(old,dict(SMALL_SHAPE,world_series_decided=True,league_schedule_ahead=False))
        for c in MLB_CLUBS:
            Pitcher.query.filter_by(team_id=c.team_id).update(dict(team_name=c.team_name,team_abbreviation=c.abbreviation))
        run=SyncRun(job_name='daily_sync',source='daily_sync',status='success',stage='acquired',
                    started_at=utc_now_naive(),completed_at=utc_now_naive(),latest_workload_date=old-timedelta(days=1))
        db.session.add(run);db.session.flush()
        snapshot=dashboard_snapshot.build_bullpen_dashboard_snapshot(sync_run_id=run.id,source='daily_sync',
                              publish=False,commit=False,raise_errors=True)
        dashboard_snapshot.publish_dashboard_snapshot(snapshot,commit=False)
        generate_tonight_v1_for_snapshot(snapshot,reference_date=old,commit=False)
        db.session.commit()
        root,run_id=snapshot.id,run.id
    with freeze_time(f'{offseason} 17:00:00',real_asyncio=True),admin.app_context():
        summary=qualify(root)
        db.session.remove()
        cluster=local.configuration()['cluster']
        with public_session(app) as (client,base):
            pin=expired.capture(client,base,root,run_id,source_cluster=cluster,
                         application_revision=local.REVISION,tool_revision=local.REVISION,schedule_summary=summary)
    # Use the rehearsal's original-cluster topology only after verifying this unique local socket.
    binding.PROJECT=binding.ORIGINAL_PROJECT
    binding.ORIGINAL_CLUSTER=cluster
    with freeze_time(f"{offseason} 17:00:00"),closing(local.connect()) as c,c,c.cursor() as q:
        transition(q,'legacy','v3',local.REVISION,pin,drain=dict(project=binding.PROJECT,
             revision=local.REVISION,endpoints=['DIRECT','SESSION','TRANSACTION'],provider_operation='css-private-socket'))
    (local.STATE/'predecessor.json').write_text(json.dumps(pin))
