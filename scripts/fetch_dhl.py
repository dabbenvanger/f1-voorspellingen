"""
Haalt de officiële pitstoptijden van de DHL Fastest Pit Stop Award op
en schrijft ze naar data/dhl-pitstops.json.

DHL staat niet toe dat een browser de data rechtstreeks ophaalt (geen CORS).
Daarom draait dit script als GitHub Action en zet het de cijfers bij de site.

Gebruik: python scripts/fetch_dhl.py
"""
import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

PAGE = "https://inmotion.dhl/en/formula-1/fastest-pit-stop-award"
BASE = "https://inmotion.dhl"
OUT = Path(__file__).resolve().parent.parent / "data" / "dhl-pitstops.json"
HEADERS = {"User-Agent": "Mozilla/5.0 (f1-voorspellingen site-updater)"}


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read().decode("utf-8", errors="replace")


def main():
    html = get(PAGE)
    match = re.search(r'data-url="(/api/f1-award-element-data/\d+)"[^>]*data-statistic="season_overview"', html)
    if not match:
        sys.exit("Geen season_overview-element gevonden op de DHL-pagina.")
    data = json.loads(get(BASE + match.group(1)))["data"]["chart"]

    fastest = data.get("season_fastest") or []
    years = [int(y) for s in fastest for y in re.findall(r"\b(20\d\d)\b", s.get("title", ""))]
    season = max(years) if years else None

    stops = [
        {
            "team": s.get("team"),
            "driver": f'{s.get("firstName", "")} {s.get("lastName", "")}'.strip(),
            "duration": s.get("duration"),
            "country": s.get("country"),
            "circuit": s.get("shortTitle"),
            "abbr": s.get("abbreviation"),
            "event": s.get("title"),
        }
        for s in fastest
    ]
    out = {
        "source": PAGE,
        "season": season,
        "fetchedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "seasonFastest": stops,
        "standings": data.get("standings") or [],
    }

    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    if {k: v for k, v in old.items() if k != "fetchedAt"} == {k: v for k, v in out.items() if k != "fetchedAt"}:
        print("Geen wijzigingen.")
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Bijgewerkt: seizoen {season}, {len(stops)} stops.")


if __name__ == "__main__":
    main()
