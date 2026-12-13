"""Independent offline oracle for the 12 candidate HTTP responses for game 775326."""
import csv
import io
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path


def verify(fixture, responses):
    plays = fixture["/game/775326/playByPlay"]["body"]["allPlays"]
    daily = fixture["https://baseballsavant.mlb.com/statcast_search/csv"]["body"]["csv"]
    fields = defaultdict(Counter)
    for row in csv.DictReader(io.StringIO(daily.lstrip("\ufeff"))):
        if row["game_pk"] != "775326":
            continue
        arm = int(row["pitcher"])
        if row["type"] == "X" and row["launch_speed_angle"]:
            label = int(row["launch_speed_angle"])
            assert 1 <= label <= 6
            fields[arm]["classified"] += 1
            fields[arm]["barrels"] += label == 6
        if not row["events"]:
            continue
        play = plays[int(row["at_bat_number"])-1]
        assert play["result"]["eventType"] == row["events"]
        if not play["playEvents"] or not play["playEvents"][-1].get("isPitch"):
            continue
        assert play["matchup"]["pitcher"]["id"] == arm
        outcome = row["events"]
        margin = int(row["fld_score"]) - int(row["bat_score"])
        for dim, key in (("type", row["pitch_type"]), ("stance", row["stand"]),
                         ("inning", row["inning"]), ("count", row["balls"]+"-"+row["strikes"]),
                         ("score", "Ahead" if margin > 0 else "Behind" if margin < 0 else "Tied")):
            for metric, amount in (("pa", 1), ("hits", outcome in {"single","double","triple","home_run"}),
                                   ("walks", outcome in {"walk","intent_walk"}),
                                   ("strikeouts", outcome in {"strikeout","strikeout_double_play"})):
                fields[arm][dim, key, metric] += amount

    totals = Counter()
    assert len(responses) == 12
    for body in responses:
        expected = fields.pop(body["pitcher"]["mlb_id"])
        b = body["batted"]
        assert b["classified_balls"] == expected.pop("classified", 0)
        assert b["barrels"] == expected.pop("barrels", 0)
        assert b["barrel_percent"] == (100*b["barrels"]/b["classified_balls"] if b["classified_balls"] else None)
        actual = {(r["dimension"],r["bucket"],m):r[m] for r in body["terminal_splits"]
                  for m in ("hits","walks","strikeouts","pa")}
        assert actual == dict(expected)
        totals.update(throws=body["coverage"]["qualified_pitches"], bf=body["appearance_batters_faced"],
                      credited=body["credited_pa"], classified=b["classified_balls"], barrels=b["barrels"])
    assert not fields
    assert totals == dict(throws=313, bf=78, credited=77, classified=43, barrels=4)
    print(dict(totals))


if __name__ == "__main__":
    verify(json.loads(Path(sys.argv[1]).read_text()),
           json.loads(Path(sys.argv[2]).read_text()))
