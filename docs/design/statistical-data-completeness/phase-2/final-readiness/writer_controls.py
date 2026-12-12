"""Run against each pinned backend with its backend directory on PYTHONPATH."""

import csv
from datetime import date
from io import StringIO
import json

from services.play_by_play_foundation import _normalize_pitch_events
from sync_v3.savant import compare_pitch_counts


def thrown(index, ordinal):
    return dict(
        index=index, pitchNumber=ordinal, playId=str(index), isPitch=True,
        details=dict(call=dict(code="F"), description="Foul", type=dict(code="FF")),
        pitchData=dict(startSpeed=94), count=dict(balls=0),
    )


def check():
    plays = [dict(
        about=dict(atBatIndex=0, inning=1, halfInning="top"),
        matchup=dict(pitcher=dict(id=10), batter=dict(id=42)),
        playEvents=[
            thrown(0, 1),
            dict(index=1, details=dict(eventType="offensive_substitution"),
                 position=dict(abbreviation="PH"), player=dict(id=42),
                 replacedPlayer=dict(id=41)),
            thrown(2, 2),
        ],
    )]
    result = _normalize_pitch_events(
        plays, game_pk=11, game_date=date(2027, 4, 1), game_type="R",
        home_team_id=1, away_team_id=2, sync_run_id=None, local_pitcher_ids={10: 101},
    )
    pitches = result["pitches"]
    normalized = [(11, 1, p["pitch_number"], p["pitcher_mlb_id"], p["batter_mlb_id"]) for p in pitches]
    summary = dict(batters=[p["batter_mlb_id"] for p in pitches])
    for label, speed in [("baseline", 94), ("altered", 120)]:
        fields = "game_pk at_bat_number pitch_number pitcher batter description type pitch_type release_speed".split()
        rows = [dict(zip(fields, map(str, values))) for values in (
            (11, 1, 1, 10, 41, "foul", "S", "FF", speed), (11, 1, 2, 10, 42, "foul", "S", "FF", 94),
        )]
        buf = StringIO()
        writer = csv.DictWriter(buf, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
        observation = dict(count_only=compare_pitch_counts(buf.getvalue(), {(11, 10): 2})["status"])
        try:
            from sync_v3.historical_pitch_binding import reconcile_daily_ordinals
        except ModuleNotFoundError as exc:
            if exc.name != "sync_v3.historical_pitch_binding":
                raise
        else:
            matched, _, exceptions = reconcile_daily_ordinals(rows, normalized, lambda _: plays)
            observation.update(matched=len(matched), withheld=[list(v) for v in exceptions.values()])
        summary[label] = observation
    return summary


if __name__ == "__main__":
    print(json.dumps(check()))
