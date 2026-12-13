"""Exercise the ordinary dated projector as the real roles on a disposable local socket."""

from pathlib import Path
from datetime import datetime, date, timedelta, timezone
import os, time, json, hashlib, resource
from contextlib import closing
from types import SimpleNamespace
from unittest.mock import patch
import psycopg2
from psycopg2.extras import Json
from sqlalchemy import URL
from flask import Flask
from utils.db import db
from sync_v3 import (
    evidence,
    savant,
    staging_projector,
    staging_product_delivery,
    render_staging,
    runtime_binding,
)
from sync_v3.rehearse import isolated_cluster
from sync_v3.intelligence_history import record_intelligence
from sync_v3.discovery import calendar_requests
from tests import production_writer_rehearsal as fixture
from sync_v3.production import LOCK
from sync_v3.staging_pitch_history import bind
from models.sync_run import SyncRun

assert runtime_binding.PRODUCTION
results = []


def games(host):
    assert host.startswith("/tmp/bos-v3-")

    def connect(role, *args):
        return psycopg2.connect(host=host, port=5432, dbname="postgres", user=role)

    def url(role, *args, **kwargs):
        return URL.create(
            "postgresql",
            username=role,
            host="localhost",
            database="postgres",
            query={"host": host, "port": "5432"},
        )

    def app_for(password, *, user, **kwargs):
        app = Flask(user)
        app.config["SQLALCHEMY_DATABASE_URI"] = url(user)
        db.init_app(app)
        return app

    with closing(connect("postgres")) as owner, closing(
        connect(runtime_binding.WORKER)
    ) as worker:
        with owner, owner.cursor() as z:
            z.execute("show listen_addresses")
            assert z.fetchone() == ("",)
        for ds, pk in [("2026-07-16", 823440), ("2024-10-12", 775326)]:
            day = date.fromisoformat(ds)
            start = time.monotonic()
            raw = json.loads(
                (Path(os.environ["PHASE2_OFFLINE_FIXTURES"]) / f"{pk}.json").read_text()
            )
            srcs = {ep: SimpleNamespace(body=r["body"]) for ep, r in raw.items()}
            now = datetime.combine(
                day, datetime.min.time(), tzinfo=timezone.utc
            ) + timedelta(days=1, hours=5)
            w = worker
            from sync_v3 import current_worker
            from freezegun import freeze_time
            from tests.sync_v3_league_fixture import league_fixtures

            template_day, fixtures = league_fixtures()
            calendar = next(
                r["body"]
                for fx in fixtures
                for r in fx["responses"]
                if r["endpoint"] == "/schedule" and "season" in r["params"]
            )
            calendar = json.loads(
                json.dumps(calendar).replace(str(template_day.year), str(day.year))
            )
            seen = []

            # Only the four pitch-domain bodies are real historical observations.
            # Other discovery inputs deliberately use empty fixtures in this private test.
            def transport(ep, params=None):
                seen.append(ep)
                if ep.endswith("/playByPlay") and seen.count(ep) == 1:
                    raise TimeoutError("isolated interrupted transport")
                if ep == "/schedule" and "season" in params:
                    return calendar
                if ep == "/schedule" and params.get("startDate") != ds:
                    return {"dates": [], "totalGames": 0}
                if ep in srcs:
                    return srcs[ep].body
                if ep == "/transactions":
                    return {"transactions": []}
                if ep.endswith("/roster"):
                    return {"teamId": int(ep.split("/")[2]), "roster": []}
                if ep.endswith("/linescore"):
                    return {"innings": []}
                raise AssertionError(("unexpected fixture endpoint", ep, params))

            with freeze_time(now), patch.object(
                current_worker.MLBApiClient, "_get", side_effect=transport
            ), patch.object(
                savant,
                "fetch",
                side_effect=lambda params: transport(savant.URL, params),
            ):
                workers = current_worker.process(w, day, max_jobs=256, profiles=True)
            assert (
                current_worker.acquisition_failed(workers)
                and workers["receipts"].get("failed") == 1
            ), workers
            with w, w.cursor() as z:
                z.execute(
                    "select id,attempts,state,lease_until from candidate.jobs where payload->>'endpoint'=%s",
                    (f"/game/{pk}/playByPlay",),
                )
                (failed,) = z.fetchall()
                assert failed[1:] == (1, "pending", None)
            with freeze_time(now + timedelta(seconds=31)), patch.object(
                current_worker.MLBApiClient, "_get", side_effect=transport
            ), patch.object(
                savant,
                "fetch",
                side_effect=lambda params: transport(savant.URL, params),
            ):
                workers = current_worker.process(w, day, max_jobs=256, profiles=True)
            with w, w.cursor() as z:
                z.execute(
                    "select attempts,state,lease_until from candidate.jobs where id=%s",
                    (failed[0],),
                )
                assert z.fetchone() == (2, "done", None)
                z.execute(
                    "select endpoint,parameters,reason from candidate.fetches where outcome<>'received'"
                )
                errors = z.fetchall()
            assert not current_worker.acquisition_failed(workers), (workers, errors)
            with w, w.cursor() as z:
                schedule = evidence.latest_qualified_source(
                    z, "/schedule", calendar_requests(day)[0].params()
                )
                assert schedule and all(
                    seen.count(ep) == (2 if ep.endswith("/playByPlay") else 1)
                    for ep in srcs
                    if ep != "/schedule"
                ), seen
            now += timedelta(seconds=1)
            snapshot, revision, h = record_intelligence(
                worker, "game_deployment", pk, day
            )
            gen = hashlib.sha256(str((day, snapshot, h)).encode()).hexdigest()
            with owner, owner.cursor() as z:
                z.execute(
                    "insert into candidate.generations(digest,represented,manifest) values(%s,%s,%s)",
                    (
                        gen,
                        day,
                        Json(
                            dict(
                                availability_reference=ds,
                                fixture="selected complete slate",
                            )
                        ),
                    ),
                )
                z.execute(
                    "insert into candidate.generation_inputs values(%s,%s)",
                    (gen, snapshot),
                )
                z.execute(
                    "insert into candidate.generation_sources values(%s,%s)",
                    (gen, schedule),
                )
            with worker, worker.cursor() as z:
                z.execute(
                    "select pg_try_advisory_lock(hashtextextended(%s,0))", (LOCK,)
                )
                assert z.fetchone() == (True,)
            try:
                with patch.object(
                    staging_projector, "_connect", side_effect=connect
                ), patch.object(
                    render_staging, "connect", side_effect=connect
                ), patch.object(
                    staging_product_delivery, "private_app", side_effect=app_for
                ), patch.object(
                    runtime_binding, "production_url", side_effect=url
                ):

                    def project():
                        return staging_projector.project_dated_schedules(
                            "fixture", "fixture", gen
                        )

                    r = project()
                    assert project()["pitch_checkpoint"] == r["pitch_checkpoint"]
                    with app_for(
                        "fixture", user=runtime_binding.PROJECTOR
                    ).app_context():
                        receipt = db.session.get(
                            SyncRun, r["pitch_checkpoint"]
                        ).publication_outcome
                        assert receipt["daily_review"]["field_denominator"] == (
                            258 if pk == 823440 else 313
                        )
                        assert receipt["daily_review"]["status"] == "pitch_counts_match"
                        # Verify publication selection using the same fixture predecessor as the scheduled projector.
                        ed = SimpleNamespace(payload={})
                        prior = SimpleNamespace(id=receipt["predecessor"], payload={})
                        bind(
                            ed,
                            prior if receipt["predecessor"] else None,
                            gen,
                            day,
                            receipt["inputs"],
                        )
                        assert (
                            ed.payload["pitch_projection_receipt"]
                            == r["pitch_checkpoint"]
                        )
                    results.append(
                        dict(
                            game=pk,
                            verified=r["verified_appearances"],
                            qualified=receipt["daily_review"]["field_denominator"],
                            worker=workers,
                            projector_repeat=True,
                            publisher_selection=True,
                            seconds=time.monotonic() - start,
                        )
                    )
                    if pk == 823440:
                        from copy import deepcopy
                        from sync_v3 import queue
                        from sync_v3.cycle import enqueue_requests, plan_children
                        from sync_v3.discovery import Request
                        from services.play_by_play_foundation import (
                            HistoricalPlayReplacementRequired,
                        )
                        from services.batter_outcome_evidence import latest_review

                        ep = f"/game/{pk}/playByPlay"
                        baseline = srcs[ep].body
                        changed = deepcopy(baseline)
                        play = changed["allPlays"][0]
                        idx = play["about"]["atBatIndex"]
                        arm = play["matchup"]["pitcher"]["id"]
                        kind = play["result"]["eventType"]
                        other = "double" if kind == "single" else "single"
                        play["result"].update(eventType=other, event=other.capitalize())

                        def successor(body, ordinal):
                            when = now + timedelta(days=ordinal)
                            with worker, worker.cursor() as z:
                                enqueue_requests(
                                    z,
                                    [Request(ep, (), 900)],
                                    when,
                                    budget="current",
                                    day=day,
                                    policy={},
                                )
                                z.execute(
                                    "select id from candidate.jobs where state='pending' and payload->>'endpoint'=%s",
                                    (ep,),
                                )
                                ((jid,),) = z.fetchall()
                                claim = queue.claim(
                                    z,
                                    when,
                                    budget="current",
                                    product_date=day,
                                    only_job_id=jid,
                                )
                            sid, status = evidence.execute(
                                worker,
                                claim,
                                lambda endpoint, params: body,
                                clock=lambda: when,
                                on_received=lambda z, i, a: plan_children(
                                    z, i, a, "current", when, day
                                ),
                            )
                            assert status == "received"
                            snap, _, h = record_intelligence(
                                worker, "game_deployment", pk, day
                            )
                            new = hashlib.sha256(
                                str((ds, snap, h, sid)).encode()
                            ).hexdigest()
                            with owner, owner.cursor() as z:
                                z.execute(
                                    "insert into candidate.generations(digest,represented,manifest) values(%s,%s,%s)",
                                    (
                                        new,
                                        day,
                                        Json(
                                            dict(
                                                availability_reference=ds,
                                                fixture="bounded source correction",
                                            )
                                        ),
                                    ),
                                )
                                z.execute(
                                    "insert into candidate.generation_inputs values(%s,%s)",
                                    (new, snap),
                                )
                                z.execute(
                                    "insert into candidate.generation_sources values(%s,%s)",
                                    (new, schedule),
                                )
                            return new, sid

                        def outcome_state():
                            with app_for(
                                "fixture", user=runtime_binding.PROJECTOR
                            ).app_context():
                                held = latest_review(db.session, pk, arm)
                                fact = db.session.execute(
                                    db.text(
                                        "select event_type_code from game_play_by_play_events where mlb_game_pk=:g and at_bat_index=:i"
                                    ),
                                    dict(g=pk, i=idx),
                                ).scalar_one()
                                n = db.session.execute(
                                    db.text(
                                        "select count(*) from game_pitch_events where mlb_game_pk=:g and is_current"
                                    ),
                                    dict(g=pk),
                                ).scalar_one()
                                return held, fact, n

                        assert outcome_state() == (None, kind, 258)
                        gen, new_source = successor(changed, 1)
                        for attempt in range(2):
                            try:
                                project()
                            except HistoricalPlayReplacementRequired:
                                pass
                            else:
                                raise AssertionError(
                                    "Contradicted official outcome should be held"
                                )
                            hold, original, count = outcome_state()
                            assert (
                                original == kind
                                and count == 258
                                and hold["evidence"]["withheld_outcomes"] == [idx]
                                and hold["evidence"]["source"] == new_source
                            )
                            if attempt == 0:
                                withheld_id = hold["id"]
                            else:
                                assert withheld_id == hold["id"]
                        gen, restored_source = successor(baseline, 2)
                        confirmed = project()
                        assert (
                            project()["pitch_checkpoint"]
                            == confirmed["pitch_checkpoint"]
                        )
                        cleared, original, count = outcome_state()
                        assert (
                            original == kind
                            and count == 258
                            and cleared["id"] != withheld_id
                            and cleared["evidence"]["source"] == restored_source
                            and cleared["evidence"]["withheld_outcomes"] == []
                        )
                        results[-1].update(
                            contradiction_held=True,
                            repeat_refusal_idempotent=True,
                            superseding_source_cleared_hold=True,
                            retained_original_code=kind,
                            unaffected_thrown_count=count,
                        )
            finally:
                with worker, worker.cursor() as z:
                    z.execute(
                        "select pg_advisory_unlock(hashtextextended(%s,0))", (LOCK,)
                    )
                    assert z.fetchone() == (True,)


class Replayed(Exception):
    pass


scope_check = fixture.check_scope


def after_verified_authority(cur, *args, **kwargs):
    scope_check(cur, *args, **kwargs)
    games(cur.connection.info.host)
    raise Replayed


with isolated_cluster(os.environ["SYNC_V3_TEST_PG_BIN"]) as (owner, _):
    try:
        with patch.object(fixture, "check_scope", side_effect=after_verified_authority):
            fixture.exercise(owner.info.host, expired=True)
    except Replayed:
        pass
assert len(results) == 2
print(
    json.dumps(
        dict(
            replays=results,
            cpu_seconds=time.process_time(),
            max_rss_bytes_macos=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
        )
    )
)
