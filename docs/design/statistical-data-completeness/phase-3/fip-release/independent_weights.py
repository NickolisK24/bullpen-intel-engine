"""Second scorer using score differences and event transition frequencies."""
import csv
import io
import json
import sys
from collections import Counter
from fractions import Fraction
from itertools import groupby
from pathlib import Path
from zipfile import ZipFile


def rows(archive, name):
    with archive.open(name) as source:
        yield from csv.DictReader(io.TextIOWrapper(source, encoding="utf-8-sig"))


def state(row, suffix):
    outs = int(row["outs_" + suffix])
    if outs == 3:
        return 24
    return 8 * outs + sum(
        1 << (base - 1) for base in range(1, 4) if row[f"br{base}_{suffix}"]
    )


def score(root, prototype):
    year = prototype["season"]
    names = ("ubb", "hbp", "single", "double", "triple", "hr")
    totals = Counter()
    transitions = Counter()
    visits = Counter()
    runs_left = Counter()

    with ZipFile(root / f"{year}.zip") as archive:
        games = {r["gid"]: int(r["innings"] or 9) for r in rows(archive, f"{year}gameinfo.csv")
                 if r["gametype"] == "regular"}
        # This reference count comes from team batting records, independently of play scoring.
        for r in rows(archive, f"{year}teamstats.csv"):
            if r["gid"] in games:
                for field in ("h", "d", "t", "hr", "w", "iw", "hbp"):
                    totals[field] += int(r["b_" + field])
        plays = (r for r in rows(archive, f"{year}plays.csv") if r["gid"] in games)
        for (game, inning, _), half in groupby(plays, lambda r: (r["gid"], int(r["inning"]), r["top_bot"])):
            records = list(half)
            if inning > games[game] or state(records[0], "pre") != 0 or state(records[-1], "post") != 24:
                continue
            score_field = "score_v" if records[0]["vis_home"] == "0" else "score_h"
            end_score = int(records[-1][score_field]) + int(records[-1]["runs"])
            for r in records:
                before, after = state(r, "pre"), state(r, "post")
                runs = int(r["runs"])
                if r["pa"] != "1" and before == after and runs == 0:
                    continue
                visits[before] += 1
                runs_left[before] += end_score - int(r[score_field])
                event = next((key for key in names[1:] if r[key] == "1"), None)
                if r["walk"] == "1" and r["iw"] == "0":
                    event = "ubb"
                if event is None and (r["ab"] == "1" or r["sf"] == "1") and int(r["outs_post"]) > int(r["outs_pre"]):
                    event = "out"
                if event:
                    transitions[event, before, after, runs] += 1

    expectancy = {s: Fraction(runs_left[s], visits[s]) for s in range(24)}
    expectancy[24] = 0
    values, samples = Counter(), Counter()
    for (event, before, after, runs), count in transitions.items():
        values[event] += count * (runs + expectancy[after] - expectancy[before])
        samples[event] += count
    relative = {key: values[key] / samples[key] - values["out"] / samples["out"] for key in names}
    counts = dict(zip(names, (totals["w"] - totals["iw"], totals["hbp"],
                  totals["h"] - totals["d"] - totals["t"] - totals["hr"],
                  totals["d"], totals["t"], totals["hr"])))
    scale = sum(counts.values()) / sum(counts[k] * relative[k] for k in names)
    assert {k: str(relative[k] * scale) for k in names} == prototype["exact_weights"]
    return year, len(expectancy) - 1, sum(samples.values())


if __name__ == "__main__":
    for proposed in json.loads(Path(__file__).with_name("woba-feasibility.json").read_text()):
        print(*score(Path(sys.argv[1]), proposed))
