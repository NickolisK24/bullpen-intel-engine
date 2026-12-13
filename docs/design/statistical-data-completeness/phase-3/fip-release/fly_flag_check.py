"""Bridge the original Retrosheet fly flag census to the proposed opportunity count."""
from collections import Counter
import json
import sys
from pathlib import Path
from zipfile import ZipFile

from audit import streams


def bridge(root, season):
    year = season["season"]
    counts = Counter()
    with ZipFile(root / f"{year}.zip") as archive:
        for r in streams(archive, f"{year}plays.csv"):
            if r["gametype"] != "regular":
                continue
            flagged = int(r["fly"]) == 1
            home_run = int(r["hr"]) == 1
            eligible = int(r["pa"]) == 1 and (home_run or
                       (int(r["bip"]) == 1 and int(r["bunt"]) == 0 and r["hittype"] in ("F", "P")))
            if flagged:
                counts["original_flag"] += 1
            if eligible:
                counts["opportunities"] += 1
            if eligible and not flagged:
                reason = "HR_" + r["hittype"] if home_run else "other_" + r["hittype"]
                counts["added_" + reason] += 1
            if flagged and not eligible:
                if int(r["bunt"]):
                    reason = "bunt"
                elif not int(r["pa"]) or not int(r["bip"]):
                    reason = "non_PA_or_non_batted_ball"
                else:
                    reason = "other_" + r["hittype"]
                counts["removed_" + reason] += 1
    assert counts["opportunities"] == season["x_candidate"]["opportunities"]
    assert counts["original_flag"] + sum(v for k,v in counts.items() if k.startswith("added_")) - sum(
        v for k,v in counts.items() if k.startswith("removed_")) == counts["opportunities"]
    return {"season": year, **counts}


if __name__ == "__main__":
    inputs = json.loads(Path(__file__).with_name("retained-method-inputs.json").read_text())
    print(json.dumps([bridge(Path(sys.argv[1]), s) for s in inputs], indent=2))
