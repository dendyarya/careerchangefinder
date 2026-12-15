"""Build data/processed/rpp.json: BEA Regional Price Parities by state (U.S. = 100), latest year.

Input: data/raw/bea/SARPP_STATE_2008_2025.csv from https://apps.bea.gov/regional/zip/SARPP.zip
(Table SARPP, released December 10, 2026: new statistics for 2025, revised 2021-2024).
Run: python3 scripts/etl/build_rpp.py
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "data" / "raw" / "bea" / "SARPP_STATE_2008_2025.csv"
OUT = ROOT / "data" / "processed" / "rpp.json"
YEAR = "2025"
LINES = {
    "RPPs: All items": "all",
    "RPPs: Goods": "goods",
    "RPPs: Services: Housing": "housing",
    "RPPs: Services: Utilities": "utilities",
    "RPPs: Services: Other": "other",
}
ABBR = {
    "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR", "California": "CA", "Colorado": "CO",
    "Connecticut": "CT", "Delaware": "DE", "District of Columbia": "DC", "Florida": "FL", "Georgia": "GA",
    "Hawaii": "HI", "Idaho": "ID", "Illinois": "IL", "Indiana": "IN", "Iowa": "IA", "Kansas": "KS",
    "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME", "Maryland": "MD", "Massachusetts": "MA", "Michigan": "MI",
    "Minnesota": "MN", "Mississippi": "MS", "Missouri": "MO", "Montana": "MT", "Nebraska": "NE", "Nevada": "NV",
    "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY", "North Carolina": "NC",
    "North Dakota": "ND", "Ohio": "OH", "Oklahoma": "OK", "Oregon": "OR", "Pennsylvania": "PA",
    "Rhode Island": "RI", "South Carolina": "SC", "South Dakota": "SD", "Tennessee": "TN", "Texas": "TX",
    "Utah": "UT", "Vermont": "VT", "Virginia": "VA", "Washington": "WA", "West Virginia": "WV",
    "Wisconsin": "WI", "Wyoming": "WY",
}


def main():
    rows = list(csv.DictReader(SRC.open(encoding="latin-1")))
    states = {}
    for r in rows:
        name = (r.get("GeoName") or "").strip().rstrip("*").strip()
        desc = (r.get("Description") or "").strip()
        if name not in ABBR or desc not in LINES:
            continue
        v = (r.get(YEAR) or "").strip()
        states.setdefault(name, {"state": name, "abbr": ABBR[name]})[LINES[desc]] = round(float(v), 1)
    assert len(states) == 51, len(states)
    for s in states.values():
        assert set(LINES.values()) <= set(s), s
        assert 70 < s["all"] < 130, s
    out = {
        "year": int(YEAR),
        "released": "2026-12-10",
        "source": "U.S. Bureau of Economic Analysis, Table SARPP: Regional Price Parities by State (U.S. = 100)",
        "url": "https://www.bea.gov/news/2026/real-personal-consumption-expenditures-state-and-real-personal-income-state-2025",
        "states": sorted(states.values(), key=lambda s: s["state"]),
    }
    OUT.write_text(json.dumps(out, indent=1) + "\n")
    hi = max(out["states"], key=lambda s: s["all"])
    lo = min(out["states"], key=lambda s: s["all"])
    print(f"{len(states)} states; highest {hi['state']} {hi['all']}, lowest {lo['state']} {lo['all']}")


if __name__ == "__main__":
    main()
