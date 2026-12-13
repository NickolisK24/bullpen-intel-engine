"""Reproduce the calibration from the four locally retained Retrosheet archives."""
import csv
import hashlib
import io
import json
import sys
from collections import Counter, defaultdict
from fractions import Fraction
from pathlib import Path
from zipfile import ZipFile

FIELDS = "p_ipouts p_er p_hr p_w p_iw p_hbp p_k".split()


def season(root, year):
    path = root / f"{year}.zip"
    with ZipFile(path) as archive:
        assert archive.testzip() is None
        def rows(kind):
            with archive.open(f"{year}{kind}.csv") as member:
                yield from csv.DictReader(io.TextIOWrapper(member, encoding="utf-8-sig"))
        games = {}
        scores = {}
        for r in rows("gameinfo"):
            if r["gametype"] == "regular":
                assert r["season"] == str(year) and r["gid"] not in games and r["visteam"] != r["hometeam"]
                assert r["wteam"] in (r["visteam"], r["hometeam"]) and r["wteam"] != r["lteam"]
                scores[r["gid"],r["visteam"]] = int(r["vruns"])
                scores[r["gid"],r["hometeam"]] = int(r["hruns"])
                games[r["gid"]] = (r["visteam"], r["hometeam"])
        sides = {(gid,t) for gid,teams in games.items() for t in teams}
        clubs = Counter(t for _,t in sides)
        assert len(clubs) == 30
        teams = {}
        for r in rows("teamstats"):
            if r["gid"] in games:
                key = (r["gid"],r["team"])
                assert r["gametype"] == "regular" and r["stattype"] == "value" and key not in teams
                teams[key] = r
        assert set(teams) == sides
        players = defaultdict(Counter)
        seen = set()
        for r in rows("pitching"):
            if r["gid"] not in games:
                continue
            key = (r["gid"],r["team"])
            identity = (*key,r["p_seq"])
            assert r["gametype"] == "regular" and r["stattype"] == "value" and identity not in seen
            seen.add(identity)
            players[key].update({f:int(r[f]) for f in FIELDS})
        assert set(players) == sides
        team_total, player_total = Counter(), Counter()
        differences = []
        for key,r in teams.items():
            assert int(r["b_r"]) == scores[key]
            opp = teams[(key[0],r["opp"])]
            for f in FIELDS:
                n = int(r[f])
                assert n >= 0
                team_total[f] += n
                player_total[f] += players[key][f]
                if n != players[key][f]:
                    differences.append([*key,f,n,players[key][f]])
                if f in ("p_hr","p_w","p_iw","p_hbp","p_k"):
                    assert n == int(opp["b"+f[1:]])
            assert int(r["p_ipouts"]) == int(r["d_po"])
        assert all(item[2] == "p_er" for item in differences)
        outs,er,hr,bb,ibb,hbp,k = [player_total[f] for f in FIELDS]
        const = Fraction(27*er-39*hr-9*(bb+hbp)+6*k,outs)
        ip = Fraction(team_total["p_ipouts"],3)
        team_er_with_individual_charges = team_total["p_er"] + sum(p-t for _,_,_,t,p in differences)
        assert const == (9*team_er_with_individual_charges - 13*team_total["p_hr"]
                         - 3*(team_total["p_w"]+team_total["p_hbp"]) + 2*team_total["p_k"])/ip
        return dict(season=year, games=len(games), club_games=clubs, team=team_total, player=player_total,
                    differences=differences, pitching_lines=len(seen), rational=str(const), decimal=float(const),
                    sha256=hashlib.sha256(path.read_bytes()).hexdigest(), bytes=path.stat().st_size,
                    url=f"https://www.retrosheet.org/downloads/{year}/{year}csvs.zip",
                    acquired=(root/f"{year}.started").read_text().strip(),
                    headers=(root/f"{year}.headers").read_text().strip().splitlines())


if __name__ == "__main__":
    print(json.dumps([season(Path(sys.argv[1]),int(y)) for y in sys.argv[2:]], indent=2, sort_keys=True))
