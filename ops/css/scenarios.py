"""Small fixture and isolation checks independent of the candidate database."""
from datetime import timedelta
import socket
from universe import Season


def check(season):
    results={}
    def verify(name,condition):
        if not condition: raise AssertionError(name)
        results[name]='passed'
    from unittest.mock import patch
    from tempfile import TemporaryDirectory
    from pathlib import Path
    import local
    import os
    with patch.dict(os.environ,CSS_MODE='invalid'):
        try:
            local.require_mode()
        except ValueError: pass
        else: raise AssertionError('Invalid simulation mode admitted')
    results['explicit_mode_guard']='passed'
    with TemporaryDirectory() as tmp:
        link=Path(tmp)/'foreign'
        link.symlink_to(local.STATE)
        with patch.object(local,'STATE',link):
            try: local.private()
            except ValueError: pass
            else: raise AssertionError('Reset guard accepted a linked destination')
    results['foreign_reset_destination_refused']='passed'
    for host in ('192.0.2.1','example.invalid'):
        try:
            socket.getaddrinfo(host,443)
        except PermissionError:
            continue
        raise AssertionError('External destination permitted')
    verify('external_dns_denied',True)
    copy=Season(season.seed,season.opening)
    games=set()
    sizes=[]
    for n in range(14):
        day=season.opening+timedelta(days=n)
        slate=season.slate(day)
        sizes.append(len(slate))
        for spec in slate:
            verify('deterministic_boxscores',season.box(day,spec)==copy.box(day,spec))
            verify('unique_games',spec[0] not in games)
            games.add(spec[0])
            from sync_v3.deployment import qualified_entries
            box=season.box(day,spec)
            lines=[dict(side=side,pitcher_mlb_id=p['person']['id'],team_id=staff['team']['id'],
                        games_started=p['stats']['pitching']['gamesStarted'],batters_faced=p['stats']['pitching']['battersFaced'],
                        pitches_thrown=p['stats']['pitching']['numberOfPitches'])
                   for side,staff in box['teams'].items() for p in staff['players'].values()]
            plays=season.plays(day,spec)['allPlays']
            entries,reason=qualified_entries(season.game(day,spec,day+timedelta(days=1)),day,lines,plays,
                                             verify_mid_pa_pitches=True)
            if reason: raise AssertionError(f'Play sequence {spec[0]}: {reason}')
            verify('source_pitch_ownership_and_batter_counts',len(entries)==len(lines))
    verify('doubleheader_and_off_day',14 in sizes and 16 in sizes)
    a,b=season.clubs[:2]
    pid=season.person(a,8)['id']
    def active(team,n):
        return {r['person']['id'] for active,r in season.members(team,season.opening+timedelta(days=n)) if active}
    verify('trade_membership',pid in active(a,7) and pid in active(b,8) and pid not in active(a,8))
    injured=season.person(a,9)['id']
    recall=season.person(a,26)['id']
    verify('il_activation_recall',injured in active(a,9) and injured not in active(a,10)
           and recall in active(a,10) and injured in active(a,13) and recall not in active(a,13))
    return results
