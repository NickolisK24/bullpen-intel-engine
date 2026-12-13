from pathlib import Path
from datetime import date, datetime, timezone, timedelta
import time, json, hashlib
from contextlib import closing
from psycopg2.extras import Json

# Run from the accepted writer candidate backend with its test dependencies.
# Source credentials use the operator's read-only DSN and are never copied to the lab.
import os
import resource
import subprocess

pg_bin = subprocess.check_output(
    [os.environ.get("PG_CONFIG", "pg_config"), "--bindir"], text=True
).strip()
import psycopg2


def reader():
    connection = psycopg2.connect(
        os.environ["BASEBALLOS_READONLY_SOURCE_DSN"],
        options="-c default_transaction_read_only=on -c timezone=UTC -c statement_timeout=15000",
    )
    connection.set_session(readonly=True)
    return connection


from sync_v3 import evidence, queue, replay, savant
from sync_v3.discovery import calendar_requests
from sync_v3.cycle import plan_children, enqueue_requests
from sync_v3.rehearse import isolated_cluster
from sync_v3.intelligence_history import record_intelligence
from sync_v3.staging_pitch_history import prepare, dated_finals, bind
from sync_v3 import staging_publication_target as target
from tests.test_sync_v3_controlled_pitch_correction import _product_target
from models.sync_run import SyncRun
from utils.db import db
from sqlalchemy import text

results = []
for ds, pk in [("2026-07-16", 823440), ("2024-10-12", 775326)]:
    start = time.monotonic()
    day = date.fromisoformat(ds)
    with closing(reader()) as c, c, c.cursor() as q:
        q.execute("set transaction isolation level repeatable read,read only")
        srcs = {}
        for ep, param in [
            ("/schedule", calendar_requests(day)[0].params()),
            (f"/game/{pk}/boxscore", {}),
            (f"/game/{pk}/playByPlay", {}),
            (savant.URL, savant.day_request(day).params()),
        ]:
            sid = evidence.latest_qualified_source(q, ep, param)
            srcs[ep] = evidence.replay(q, sid)
    with isolated_cluster(pg_bin) as (owner, connect), closing(connect()) as w:
        replay.install(owner)
        app = _product_target(owner)
        target.TARGET = "controlled_rehearsal_test"
        now = datetime.combine(
            day, datetime.min.time(), tzinfo=timezone.utc
        ) + timedelta(days=1, hours=5)
        with w, w.cursor() as z:
            enqueue_requests(
                z,
                [calendar_requests(day)[0]],
                now,
                budget="current",
                day=day,
                policy={},
            )
        for ep in srcs:
            with w, w.cursor() as z:
                z.execute(
                    "select id from candidate.jobs where state='pending' and payload->>'endpoint'=%s",
                    (ep,),
                )
                ((jid,),) = z.fetchall()
                cl = queue.claim(
                    z, now, budget="current", product_date=day, only_job_id=jid
                )
            val = srcs[ep].body
            sid, status = evidence.execute(
                w,
                cl,
                lambda endpoint, params: val,
                clock=lambda: now,
                on_received=lambda z, i, a: plan_children(
                    z, i, a, "current", now, day, statcast=True, policy={}
                ),
            )
            assert status == "received", (ep, status)
            if ep == "/schedule":
                schedule = sid
            now += timedelta(seconds=1)
        snapshot, revision, h = record_intelligence(w, "game_deployment", pk, day)
        gen = hashlib.sha256(str((ds, snapshot, h)).encode()).hexdigest()
        with owner, owner.cursor() as z:
            z.execute(
                "insert into candidate.generations(digest,represented,manifest) values(%s,%s,%s)",
                (gen, day, Json({"fixture_scope": "complete retained slate"})),
            )
            z.execute(
                "insert into candidate.generation_inputs values(%s,%s)", (gen, snapshot)
            )
        with (
            w
        ), w.cursor() as z, app.app_context(), db.session.begin(), evidence.reuse_replay_bodies():
            z.execute("set transaction isolation level repeatable read,read only")
            finals = list(
                dated_finals(z, {"source": schedule}, evidence.replay(z, schedule), day)
            )
            args = [(g, box) for g, _, box in finals]

            def project():
                return target.project_final_appearances(
                    [(g, evidence.replay(z, box).body, f, {}) for g, f, box in finals],
                    day,
                    include_context=False,
                    in_transaction=True,
                )

            _, rid = prepare(z, gen, day, args, project, schedule=schedule)
            receipt = db.session.get(SyncRun, rid).publication_outcome
            assert receipt["daily_review"][
                "status"
            ] == "pitch_counts_match" and receipt["daily_review"][
                "field_denominator"
            ] == (
                258 if pk == 823440 else 313
            )
            _, repeat = prepare(z, gen, day, args, project, schedule=schedule)
            assert rid == repeat
            from types import SimpleNamespace

            edition = SimpleNamespace(payload={})
            bind(edition, None, gen, day, receipt["inputs"])
            assert edition.payload["pitch_projection_receipt"] == rid
            results.append(
                dict(
                    game=pk,
                    date=ds,
                    pitches=receipt["daily_review"]["field_denominator"],
                    appearances=len(finals[0][1]),
                    elapsed_seconds=time.monotonic() - start,
                    official_receipts=4,
                    repeat=True,
                    publication_binding=True,
                )
            )
        # Simulate an independently revised Savant observation after the pinned edition.
        import csv, io

        raw = srcs[savant.URL].body["csv"]
        reader_csv = csv.DictReader(io.StringIO(raw.lstrip("\ufeff")))
        rows = list(reader_csv)
        bad = next(
            x
            for x in rows
            if x["release_speed"]
            and x["description"] not in ("automatic_ball", "automatic_strike")
        )
        original = bad["release_speed"]
        bad["release_speed"] = "120.0"
        stream = io.StringIO()
        wr = csv.DictWriter(stream, fieldnames=reader_csv.fieldnames)
        wr.writeheader()
        wr.writerows(rows)
        csv_body = stream.getvalue()
        value = dict(csv=csv_body, sha256=hashlib.sha256(csv_body.encode()).hexdigest())
        now += timedelta(days=1)
        with w, w.cursor() as z:
            enqueue_requests(
                z, [savant.day_request(day)], now, budget="current", day=day, policy={}
            )
            z.execute(
                "select id from candidate.jobs where state='pending' and payload->>'endpoint'=%s",
                (savant.URL,),
            )
            ((jid,),) = z.fetchall()
            claim = queue.claim(
                z, now, budget="current", product_date=day, only_job_id=jid
            )
        newer, status = evidence.execute(
            w, claim, lambda endpoint, params: value, clock=lambda: now
        )
        assert status == "received"
        with w, w.cursor() as z, app.app_context(), db.session.begin():
            _, revision = prepare(z, gen, day, args, project, schedule=schedule)
            revised = db.session.get(SyncRun, revision).publication_outcome
            assert revised["supersedes_daily_receipt"] == rid and revision != rid
            assert (
                revised["daily_review"]["field_denominator"]
                == receipt["daily_review"]["field_denominator"]
            )
            assert any(
                "release_speed" in e["fields"]
                and e["pa"] == int(bad["at_bat_number"])
                and e["savant_ordinal"] == int(bad["pitch_number"])
                for e in revised["daily_review"]["field_exceptions"]
            )
            assert db.session.get(SyncRun, rid).publication_outcome == receipt
            results[-1].update(
                corrected_speed_control=[original, 120], original_receipt_preserved=True
            )
        print(results[-1], flush=True)
print(
    json.dumps(
        dict(
            replays=results,
            process_cpu_seconds=time.process_time(),
            max_rss_native_units=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
        )
    )
)
