"""Read-only witness for the projector's dated roster comparison."""
from contextlib import closing
from datetime import timezone
import local


def compare(day):
    from sync_v3 import evidence
    from sync_v3.discovery import roster_requests
    from services.mlb_club_directory import MLB_TEAM_IDS
    from services.roster_evidence import RunRosterEvidence
    from scripts.rehearse_selected_roster import CapturedRoster
    rows=[]
    with closing(local.connect('sync_v3_worker')) as worker,worker.cursor() as q,closing(local.connect()) as target,target.cursor() as t:
        t.execute('set transaction read only')
        q.execute('set transaction read only')
        for team in sorted(MLB_TEAM_IDS):
            bodies={}
            receipts={}
            for req in roster_requests(day,[team]):
                kind=req.params()['rosterType']
                src=evidence.latest_qualified_source(q,req.endpoint,req.params())
                obs=evidence.replay(q,src)
                bodies[kind]=obs.body
                receipts[kind]=src,obs.retrieved_at
            capture=RunRosterEvidence(CapturedRoster(team,day,bodies),represented_date=day)
            t.execute("""select a.payload_json->'acquired_at_utc' from source_observations o
                         join source_subjects s on s.id=o.source_subject_id
                         join source_payload_artifacts a on a.id=o.payload_artifact_id
                         where s.subject_key=%s and s.baseball_date=%s order by o.version_number desc limit 1""",
                      (f'primary:{team}:active',day))
            cohort=t.fetchone()[0]
            for kind,(src,stamp) in receipts.items():
                t.execute("""select o.id,o.observed_at,o.is_authoritative,o.completeness,a.payload_json
                        from source_subjects s join source_observations o on s.id=o.source_subject_id
                        join source_payload_artifacts a on a.id=o.payload_artifact_id
                        where s.subject_key=%s and s.baseball_date=%s and s.source_domain='roster'
                        order by o.version_number desc limit 1""",(f'primary:{team}:{kind}',day))
                oid,when,authority,completeness,artifact=t.fetchone()
                same_contents=artifact['records']==list(capture.roster_view(team,kind).entries)
                t.execute("""select count(*) from source_fetch_attempts where source_observation_id=%s
                          and completed_at=%s and status='succeeded' and completeness='complete'""",
                          (oid,stamp.astimezone(timezone.utc).replace(tzinfo=None)))
                from utils.time import to_utc_iso
                attempts=t.fetchone()[0]
                confirmed=cohort[kind]==to_utc_iso(stamp) and attempts==1
                rows.append(dict(confirmed=confirmed,team=team,kind=kind,source_receipt=src,product_observation=oid,
                         same_contents=same_contents,authoritative=authority,completeness=completeness,
                         product_stamp=str(when),source_stamp=str(stamp.astimezone(timezone.utc).replace(tzinfo=None))))
    matched=[r for r in rows if r['same_contents'] and r['authoritative'] and r['completeness']=='complete'
             and r['product_stamp']!=r['source_stamp']]
    return dict(date=str(day),observations=len(rows),confirmed=sum(r['confirmed'] and r['same_contents'] and r['authoritative'] and r['completeness']=='complete' for r in rows),timestamp_only=len(matched),example=matched[0] if matched else None)
