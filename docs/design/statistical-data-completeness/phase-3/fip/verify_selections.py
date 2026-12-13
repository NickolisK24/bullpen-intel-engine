"""Compare candidate HTTP baseline, last five and every five-game rolling point to Retrosheet."""
import csv
import io
import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from zipfile import ZipFile

def verify(reference, archive_dir, response_dir, pitcher, team, app_id, club):
    year = reference["season"]
    with ZipFile(archive_dir / f"{year}.zip") as z, z.open(f"{year}pitching.csv") as f:
        lines = sorted((r for r in csv.DictReader(io.TextIOWrapper(f)) if
                        r["id"] == pitcher and r["team"] == team and r["gametype"] == "regular"),
                       key=lambda r:(r["date"],int(r["number"])))
    data = json.loads((response_dir/f"live-read-{app_id}-{year}-regular-{club}.json").read_text())
    def independent(selection):
        def total(k):
            return sum(int(r[k]) for r in selection)
        outs = total("p_ipouts")
        assert outs > 0
        n,d = map(int,reference["rational"].split("/"))
        fip = Decimal(3*(13*total("p_hr")+3*(total("p_w")+total("p_hbp"))-2*total("p_k")))/outs + Decimal(n)/d
        diff = Decimal(27*total("p_er"))/outs - fip
        return [str(v.quantize(Decimal(".01"),rounding=ROUND_HALF_UP)) for v in (fip,diff)]
    for key, sample in [("baseline",lines),("recent",lines[-5:])]:
        s = data[key]
        assert len(sample) == s["appearances"] == s["advanced"]["fip"]["covered"]
        assert independent(sample) == [s["advanced"][m]["value"] for m in ("fip","era_minus_fip")]
    assert len(data["trend"]) == len(lines)-4
    for i,point in enumerate(data["trend"]):
        window = lines[i:i+5]
        assert point["date"].replace("-","") == window[-1]["date"]
        assert independent(window)[0] == point["value"]
    return dict(year=year,team=team,pitcher=pitcher,outings=len(lines),baseline=independent(lines),
                last_five=independent(lines[-5:]),rolling_checks=len(data["trend"]))

if __name__=="__main__":
    refs={r["season"]:r for r in json.loads(Path(__file__).with_name("season-evidence.json").read_text())}
    print(json.dumps([verify(refs[y],Path(sys.argv[1]),Path(sys.argv[2]),pid,t,local,club)
                      for y,pid,t,local,club in [(2024,"chavj001","ATL",1434,0),
                          (2025,"blacp001","NYN",722,121),(2025,"blacp001","NYA",722,147)]],indent=2))
