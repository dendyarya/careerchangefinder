"""Build data/tests/aptitude.json: free ability practice tests (our own questions).

Generated sections (numbers, figures, gears, ordering puzzles, error checking, process diagrams) are computed
and checked here, so every keyed answer is verified by code. Hand-written sections (verbal, critical thinking,
situational judgement, syllogisms, analogies) are reviewed by hand; see docs/tests.md.

Deterministic: fixed seeds. Run: python3 scripts/etl/build_aptitude.py
"""
import itertools
import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data" / "tests" / "aptitude.json"
L = "ABCDEFGH"

INK = "#0f2742"


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'


def distinct(correct, cands, n=4):
    """First n candidates that differ from the correct answer and from each other."""
    out = []
    for c in cands:
        if c != correct and c not in out:
            out.append(c)
    assert len(out) >= n, (correct, cands)
    return out[:n]


def shuffle_options(rng, correct, wrong):
    """Return (options, answer index) with the correct option at a random place; all options distinct."""
    opts = [correct] + list(wrong)
    assert len(set(map(str, opts))) == len(opts), opts
    rng.shuffle(opts)
    return opts, opts.index(correct)


# ---------------------------------------------------------------- numerical reasoning (tables)
def numerical(rng):
    qs = []
    tables = [
        {
            "caption": "Job openings posted by a staffing agency (practice data)",
            "head": ["Field", "2024", "2025"],
            "rows": [["Health care", 480, 552], ["Construction", 300, 285], ["Tech", 250, 300], ["Retail", 400, 360]],
        },
        {
            "caption": "Weekly hours worked by a team of four (practice data)",
            "head": ["Employee", "Week 1", "Week 2", "Week 3"],
            "rows": [["Ana", 38, 42, 40], ["Ben", 35, 35, 41], ["Chen", 40, 44, 36], ["Dee", 32, 30, 34]],
        },
        {
            "caption": "Training course prices and places sold (practice data)",
            "head": ["Course", "Price ($)", "Places sold"],
            "rows": [["First aid", 120, 45], ["Forklift", 350, 18], ["Excel", 90, 60], ["Welding", 800, 12]],
        },
    ]

    def num(x):
        return f"{x:,.0f}" if float(x).is_integer() else f"{x:,.1f}"

    t = tables[0]
    r = {row[0]: row[1:] for row in t["rows"]}
    # 1 percent change health care
    c = (552 - 480) / 480 * 100
    o, a = shuffle_options(rng, f"{c:.0f}%", ["12%", "72%", "13%", "18%"])
    qs.append(dict(table=t, q="By what percentage did health care openings rise from 2024 to 2025?", options=o, answer=a,
                   explain="(552 − 480) ÷ 480 = 72 ÷ 480 = 0.15, an increase of 15%."))
    # 2 field with a fall
    tot24 = sum(v[0] for v in r.values())
    tot25 = sum(v[1] for v in r.values())
    d = tot25 - tot24
    o, a = shuffle_options(rng, num(d), distinct(num(d), [num(d + 10), num(d - 20), num(tot25), num(d + 30)]))
    qs.append(dict(table=t, q="How many more openings were posted in 2025 than in 2024, across all four fields?", options=o, answer=a,
                   explain=f"2024 total: 480 + 300 + 250 + 400 = {tot24}. 2025 total: 552 + 285 + 300 + 360 = {tot25}. Difference: {tot25 - tot24}."))
    # 3 share of tech in 2025
    c = 300 / tot25 * 100
    o, a = shuffle_options(rng, f"{c:.1f}%", distinct(f"{c:.1f}%", [f"{300 / tot24 * 100:.1f}%", "25.0%", f"{250 / tot25 * 100:.1f}%", "22.5%", "18.0%"]))
    qs.append(dict(table=t, q="What share of all 2025 openings were in tech, to one decimal place?", options=o, answer=a,
                   explain=f"300 ÷ {tot25} = {c / 100:.4f}, or {c:.1f}%."))
    # 4 retail fall percent
    o, a = shuffle_options(rng, "10%", ["40%", "11%", "9%", "4%"])
    qs.append(dict(table=t, q="By what percentage did retail openings fall from 2024 to 2025?", options=o, answer=a,
                   explain="(400 − 360) ÷ 400 = 40 ÷ 400 = 0.10, a fall of 10%."))

    t = tables[1]
    # 5 total hours Chen
    o, a = shuffle_options(rng, "120", ["116", "124", "118", "122"])
    qs.append(dict(table=t, q="How many hours did Chen work in total over the three weeks?", options=o, answer=a,
                   explain="40 + 44 + 36 = 120."))
    # 6 average week 2
    w2 = [42, 35, 44, 30]
    o, a = shuffle_options(rng, num(sum(w2) / 4), ["37.0", "38.5", "36.0", "39.5"])
    qs.append(dict(table=t, q="What was the average number of hours worked per person in week 2?", options=o, answer=a,
                   explain=f"(42 + 35 + 44 + 30) ÷ 4 = {sum(w2)} ÷ 4 = {sum(w2) / 4:.2f}, or {sum(w2) / 4:.1f} to one decimal place."))
    # 7 overtime beyond 40
    ot = sum(max(0, h - 40) for row in t["rows"] for h in row[1:])
    o, a = shuffle_options(rng, str(ot), [str(ot - 2), str(ot + 2), str(ot + 4), str(ot - 4)])
    qs.append(dict(table=t, q="Hours above 40 in a week are paid as overtime. How many overtime hours did the team work in total?", options=o, answer=a,
                   explain="Ana 2 (week 2), Ben 1 (week 3), Chen 4 (week 2). Total: 2 + 1 + 4 = 7."))
    assert ot == 7
    # 8 pay at $25 per hour + 1.5x overtime for Ana
    ana_reg = 38 + 40 + 40
    pay = ana_reg * 25 + 2 * 25 * 1.5
    o, a = shuffle_options(rng, f"${pay:,.0f}", distinct(f"${pay:,.0f}", [f"${120 * 25:,.0f}", f"${ana_reg * 25:,.0f}", f"${ana_reg * 25 + 2 * 25 * 2:,.0f}", f"${120 * 25 + 2 * 25 * 1.5:,.0f}"]))
    qs.append(dict(table=t, q="Ana earns $25 an hour and 1.5 times that rate for overtime (hours above 40 in a week). What did she earn over the three weeks?", options=o, answer=a,
                   explain=f"Regular hours: 38 + 40 + 40 = {ana_reg}, × $25 = ${ana_reg * 25:,}. Overtime: 2 hours × $37.50 = $75. Total: ${pay:,.0f}."))

    t = tables[2]
    rev = {row[0]: row[1] * row[2] for row in t["rows"]}
    best = max(rev, key=rev.get)
    o, a = shuffle_options(rng, best, [k for k in rev if k != best][:3] + ["All four are equal"])
    qs.append(dict(table=t, q="Which course brought in the most money?", options=o, answer=a,
                   explain="Revenue = price × places: first aid $5,400, forklift $6,300, Excel $5,400, welding $9,600. Welding is highest."))
    assert best == "Welding"
    tot = sum(rev.values())
    o, a = shuffle_options(rng, f"${tot:,}", [f"${tot - 900:,}", f"${tot + 1200:,}", f"${1360 * 135:,}", f"${tot - 5400:,}"])
    qs.append(dict(table=t, q="What was the total revenue from all four courses?", options=o, answer=a,
                   explain=f"$5,400 + $6,300 + $5,400 + $9,600 = ${tot:,}."))
    sale = 350 * 1.2 * 0.9
    o, a = shuffle_options(rng, f"${sale:,.0f}", ["$385", "$350", "$420", "$392"])
    qs.append(dict(table=t, q="The forklift course price rises 20% next year, then is cut by 10% in a sale. What is the sale price?", options=o, answer=a,
                   explain=f"$350 × 1.20 = $420. $420 × 0.90 = ${sale:,.0f}. A 20% rise followed by a 10% cut is not the same as a 10% rise ($385)."))
    o, a = shuffle_options(rng, "5 : 1", ["4 : 1", "3 : 1", "1 : 5", "6 : 1"])
    qs.append(dict(table=t, q="What is the ratio of Excel places sold to welding places sold, in its simplest form?", options=o, answer=a,
                   explain="60 : 12. Divide both by 12: 5 : 1."))
    return qs


# ---------------------------------------------------------------- number series
SERIES = [
    ([3, 7, 11, 15, 19], 23, "Add 4 each time."),
    ([2, 6, 18, 54, 162], 486, "Multiply by 3 each time."),
    ([1, 4, 9, 16, 25], 36, "Square numbers: 1², 2², 3², 4², 5², so next is 6² = 36."),
    ([5, 8, 13, 20, 29], 40, "The gap grows by 2: +3, +5, +7, +9, so next is +11."),
    ([1, 1, 2, 3, 5, 8], 13, "Each number is the sum of the two before it: 5 + 8 = 13."),
    ([64, 32, 16, 8, 4], 2, "Divide by 2 each time."),
    ([2, 5, 11, 23, 47], 95, "Double and add 1: 47 × 2 + 1 = 95."),
    ([10, 7, 12, 9, 14], 11, "Alternate −3 and +5: 14 − 3 = 11."),
    ([3, 6, 4, 8, 6, 12], 10, "Alternate ×2 and −2: 12 − 2 = 10."),
    ([1, 8, 27, 64], 125, "Cube numbers: 1³, 2³, 3³, 4³, so next is 5³ = 125."),
    ([100, 95, 85, 70, 50], 25, "The amount taken away grows by 5: −5, −10, −15, −20, so next is −25."),
    ([2, 3, 5, 7, 11, 13], 17, "Prime numbers in order; the next prime after 13 is 17."),
    ([4, 9, 19, 39, 79], 159, "Double and add 1: 79 × 2 + 1 = 159."),
    ([7, 10, 16, 25, 37], 52, "The gap grows by 3: +3, +6, +9, +12, so next is +15."),
    ([1, 2, 6, 24, 120], 720, "Multiply by 2, 3, 4, 5, then 6: 120 × 6 = 720."),
]


def number_series(rng, picks):
    qs = []
    for k in picks:
        seq, ans, why = SERIES[k]
        cand = [ans + d for d in (-2, -1, 1, 2, 3, 4, 5, -3, 6, 10)] + [ans * 2, ans - seq[-1] + seq[-1] * 2]
        wrong = []
        for c in cand:
            if c != ans and c > 0 and c not in wrong:
                wrong.append(c)
        wrong = rng.sample(wrong, 4)
        o, a = shuffle_options(rng, str(ans), [str(w) for w in wrong])
        qs.append(dict(q=f"What number comes next?  {',  '.join(map(str, seq))},  ?", options=o, answer=a, explain=why))
    return qs


# ---------------------------------------------------------------- abstract figures
SHAPES = ["circle", "square", "triangle", "pentagon", "hexagon"]


def poly(n, r, cx, cy, rot):
    import math

    pts = []
    for i in range(n):
        ang = math.radians(rot - 90 + 360 * i / n)
        pts.append(f"{cx + r * math.cos(ang):.1f},{cy + r * math.sin(ang):.1f}")
    return " ".join(pts)


def cell(f, size=72):
    """f: dict(shape, fill, dots, rot, corner). Draw one figure in a box."""
    c = size / 2
    fill = INK if f["fill"] else "#ffffff"
    s = f'<rect x="1" y="1" width="{size - 2}" height="{size - 2}" fill="#ffffff" stroke="#9aa8b8" stroke-width="1.5"/>'
    if f["shape"] == "circle":
        s += f'<circle cx="{c}" cy="{c - 2}" r="19" fill="{fill}" stroke="{INK}" stroke-width="2.5"/>'
    else:
        n = {"square": 4, "triangle": 3, "pentagon": 5, "hexagon": 6}[f["shape"]]
        s += f'<polygon points="{poly(n, 21, c, c - 2, f["rot"] + (45 if n == 4 else 0))}" fill="{fill}" stroke="{INK}" stroke-width="2.5"/>'
    n = f["dots"]
    for i in range(n):
        s += f'<circle cx="{c - (n - 1) * 4 + i * 8}" cy="{size - 8}" r="3" fill="{INK}"/>'
    cx, cy = [(8, 8), (size - 8, 8), (size - 8, size - 8), (8, size - 8)][f["corner"]]
    if f["corner"] >= 0:
        s += f'<rect x="{cx - 4}" y="{cy - 4}" width="8" height="8" fill="#d9480f"/>'
    return s


def row_svg(figs, gap=10, size=72, last_q=True):
    body = ""
    for i, f in enumerate(figs):
        body += f'<g transform="translate({i * (size + gap)},0)">{cell(f, size)}</g>'
    if last_q:
        x = len(figs) * (size + gap)
        body += f'<rect x="{x + 1}" y="1" width="{size - 2}" height="{size - 2}" fill="#f2f5f8" stroke="#9aa8b8" stroke-width="1.5" stroke-dasharray="4 3"/>'
        body += f'<text x="{x + size / 2}" y="{size / 2 + 10}" font-size="30" font-family="sans-serif" text-anchor="middle" fill="{INK}">?</text>'
    n = len(figs) + (1 if last_q else 0)
    return svg(n * (size + gap) - gap, size, body)


def one_svg(f, size=72):
    return svg(size, size, cell(f, size))


def key(f):
    return (f["shape"], f["fill"], f["dots"], f["rot"] % 360, f["corner"])


ABSTRACT_RULES = [
    # (description, step function on index i -> figure)
    ("The marker moves one corner clockwise each step and one dot is added each step.",
     lambda i: dict(shape="square", fill=False, dots=i + 1, rot=0, corner=i % 4)),
    ("The fill alternates (white, black) and the marker moves one corner clockwise each step.",
     lambda i: dict(shape="circle", fill=i % 2 == 1, dots=2, rot=0, corner=i % 4)),
    ("The triangle turns 90° clockwise each step and the dots go down by one.",
     lambda i: dict(shape="triangle", fill=False, dots=5 - i, rot=90 * i, corner=-1)),
    ("The shape gains one side each step (triangle, square, pentagon, hexagon), and the fill alternates.",
     lambda i: dict(shape=["triangle", "square", "pentagon", "hexagon", "circle"][i], fill=i % 2 == 0, dots=0, rot=0, corner=-1) if i < 4 else None),
    ("The marker moves one corner anticlockwise each step and the fill stays black.",
     lambda i: dict(shape="pentagon", fill=True, dots=1, rot=0, corner=(-i) % 4)),
    ("The dots go 1, 2, 3, 4, then 5, and the triangle turns 180° each step.",
     lambda i: dict(shape="triangle", fill=True, dots=i + 1, rot=180 * i, corner=-1)),
    ("Every step the marker moves two corners on, and the shape alternates between square and circle.",
     lambda i: dict(shape="square" if i % 2 == 0 else "circle", fill=False, dots=0, rot=0, corner=(2 * i) % 4)),
    ("The fill alternates and the dots go up by two each step.",
     lambda i: dict(shape="hexagon", fill=i % 2 == 0, dots=(2 * i) % 7, rot=0, corner=-1) if i < 4 else None),
    ("The triangle turns 90° anticlockwise each step and the marker stays in the top left corner.",
     lambda i: dict(shape="triangle", fill=False, dots=0, rot=-90 * i, corner=0)),
    ("The marker moves one corner clockwise each step; the fill turns black and stays black after the second step.",
     lambda i: dict(shape="circle", fill=i >= 2, dots=3, rot=0, corner=i % 4)),
    ("The dots go down by one each step and the shape alternates between pentagon and square.",
     lambda i: dict(shape="pentagon" if i % 2 == 0 else "square", fill=False, dots=5 - i, rot=0, corner=-1)),
    ("The marker moves one corner clockwise each step and the triangle turns 90° clockwise each step.",
     lambda i: dict(shape="triangle", fill=True, dots=0, rot=90 * i, corner=i % 4)),
]


def tri_equivalent(f):
    """Triangles look the same every 120°; squares every 90° (drawn rotated 45), circles always."""
    g = dict(f)
    if g["shape"] == "triangle":
        g["rot"] = g["rot"] % 120
    elif g["shape"] == "square":
        g["rot"] = g["rot"] % 90
    elif g["shape"] in ("circle",):
        g["rot"] = 0
    elif g["shape"] == "pentagon":
        g["rot"] = g["rot"] % 72
    elif g["shape"] == "hexagon":
        g["rot"] = g["rot"] % 60
    return key(g)


def abstract(rng, picks):
    qs = []
    for k in picks:
        why, fn = ABSTRACT_RULES[k]
        if k in (3, 7):
            seq = [fn(i) for i in range(3)]
            ans = fn(3)
        else:
            seq = [fn(i) for i in range(4)]
            ans = fn(4)
        # distractors: change one attribute
        cands = []
        for attr in ("fill", "dots", "corner", "rot", "shape"):
            for _ in range(6):
                g = dict(ans)
                if attr == "fill":
                    g["fill"] = not g["fill"]
                elif attr == "dots":
                    g["dots"] = max(0, min(6, g["dots"] + rng.choice([-2, -1, 1, 2])))
                elif attr == "corner":
                    if g["corner"] < 0:
                        continue
                    g["corner"] = (g["corner"] + rng.choice([1, 2, 3])) % 4
                elif attr == "rot":
                    if g["shape"] not in ("triangle",):
                        continue
                    g["rot"] = g["rot"] + rng.choice([90, 180, 270])
                else:
                    g["shape"] = rng.choice([s for s in SHAPES if s != g["shape"]])
                if tri_equivalent(g) != tri_equivalent(ans) and all(tri_equivalent(g) != tri_equivalent(c) for c in cands):
                    cands.append(g)
        wrong = rng.sample(cands, 4)
        opts = [ans] + wrong
        rng.shuffle(opts)
        a = opts.index(ans)
        qs.append(dict(q="Which figure comes next in the series?", figure=row_svg(seq), options=[one_svg(o) for o in opts],
                       optionFigures=True, answer=a, explain=why))
    return qs


# ---------------------------------------------------------------- spatial (rotation, not mirror)
SHAPES_CELLS = [
    [(0, 0), (1, 0), (2, 0), (2, 1), (3, 1)],
    [(0, 0), (0, 1), (1, 1), (2, 1), (2, 2), (3, 2)],
    [(0, 1), (1, 1), (1, 0), (2, 0), (2, 2)],
    [(0, 0), (1, 0), (1, 1), (1, 2), (2, 2), (0, 2)][:5] + [(3, 2)],
    [(0, 0), (1, 0), (2, 0), (3, 0), (1, 1)],
    [(0, 0), (0, 1), (1, 1), (1, 2), (2, 1)],
    [(0, 0), (1, 0), (2, 0), (0, 1), (0, 2), (1, 2)],
    [(0, 1), (1, 1), (2, 1), (2, 0), (3, 0), (1, 2)],
    [(0, 0), (1, 0), (1, 1), (2, 1), (3, 1), (3, 2)],
    [(0, 2), (0, 1), (1, 1), (1, 0), (2, 0), (3, 0)],
]


def norm(cells):
    mx = min(x for x, _ in cells)
    my = min(y for _, y in cells)
    return tuple(sorted((x - mx, y - my) for x, y in cells))


def rot90(cells):
    return norm([(-y, x) for x, y in cells])


def mirror(cells):
    return norm([(-x, y) for x, y in cells])


def rotations(cells):
    out = [norm(cells)]
    for _ in range(3):
        out.append(rot90(out[-1]))
    return out


def cells_svg(cells, unit=16, pad=6):
    w = (max(x for x, _ in cells) + 1) * unit + 2 * pad
    h = (max(y for _, y in cells) + 1) * unit + 2 * pad
    body = "".join(
        f'<rect x="{pad + x * unit}" y="{pad + y * unit}" width="{unit}" height="{unit}" fill="#5b8fd1" stroke="{INK}" stroke-width="1.5"/>'
        for x, y in cells
    )
    size = 4 * unit + 2 * pad
    ox, oy = (size - w) / 2, (size - h) / 2
    return svg(size, size, f'<g transform="translate({ox},{oy})">{body}</g>')


def spatial(rng):
    qs = []
    for cells in SHAPES_CELLS:
        base = norm(cells)
        rots = rotations(base)
        mir = rotations(mirror(base))
        assert not set(rots) & set(mir), "shape must look different in a mirror"
        ans = rng.choice(rots[1:])
        mir_opts = rng.sample(list(dict.fromkeys(mir)), 4) if len(set(mir)) >= 4 else None
        assert mir_opts and len(set(mir_opts)) == 4
        opts = [ans] + mir_opts[:3]
        rng.shuffle(opts)
        qs.append(dict(q="Which option is the shape above, turned around without flipping it over?", figure=cells_svg(base),
                       options=[cells_svg(o) for o in opts], optionFigures=True, answer=opts.index(ans),
                       explain="Only one option can be made by turning the shape in the plane. The other three are mirror images: you would have to flip the shape over to get them."))
    return qs


# ---------------------------------------------------------------- diagrammatic (process rules)
OPS = {
    "▲": ("Reverse the order", lambda s: s[::-1]),
    "●": ("Move the first letter to the end", lambda s: s[1:] + s[0]),
    "■": ("Change each letter to the next letter in the alphabet", lambda s: "".join(chr((ord(c) - 65 + 1) % 26 + 65) for c in s)),
    "◆": ("Swap the first two letters", lambda s: s[1] + s[0] + s[2:]),
}
LEGEND = "Rules: " + "; ".join(f"{k} = {v[0].lower()}" for k, v in OPS.items()) + "."


def flow_svg(start, ops):
    w = 90 + len(ops) * 70 + 90
    body = f'<rect x="2" y="20" width="76" height="36" rx="6" fill="#eef3f8" stroke="{INK}" stroke-width="1.5"/>'
    body += f'<text x="40" y="44" font-size="16" font-family="monospace" text-anchor="middle" fill="{INK}">{start}</text>'
    x = 80
    for op in ops:
        body += f'<line x1="{x}" y1="38" x2="{x + 20}" y2="38" stroke="{INK}" stroke-width="1.5"/>'
        body += f'<rect x="{x + 20}" y="18" width="40" height="40" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="1.5"/>'
        body += f'<text x="{x + 40}" y="46" font-size="22" font-family="sans-serif" text-anchor="middle" fill="{INK}">{op}</text>'
        x += 60
        body += f'<line x1="{x}" y1="38" x2="{x + 10}" y2="38" stroke="{INK}" stroke-width="1.5"/>'
        x += 10
    body += f'<line x1="{x}" y1="38" x2="{x + 10}" y2="38" stroke="{INK}" stroke-width="1.5"/><polygon points="{x + 10},33 {x + 18},38 {x + 10},43" fill="{INK}"/>'
    body += f'<text x="{x + 46}" y="46" font-size="22" font-family="sans-serif" text-anchor="middle" fill="{INK}">?</text>'
    return svg(x + 80, 76, body)


def diagrammatic(rng):
    qs = []
    words = ["CAB", "DOG", "MAPLE", "TRAIN", "BOLT", "STAR", "PLANE", "CORE", "LIGHT", "WAVE"]
    seqs = [["▲", "●"], ["■", "▲"], ["●", "◆"], ["◆", "■", "▲"], ["●", "●", "▲"], ["■", "◆"], ["▲", "◆", "●"], ["■", "■", "●"], ["◆", "▲", "■"], ["●", "▲", "◆"]]
    for w, ops in zip(words, seqs):
        s = w
        steps = []
        for op in ops:
            s2 = OPS[op][1](s)
            steps.append(f"{op}: {s} → {s2}")
            s = s2
        ans = s
        cands = set()
        for perm in itertools.permutations(ops):
            t = w
            for op in perm:
                t = OPS[op][1](t)
            cands.add(t)
        for op in OPS:
            cands.add(OPS[op][1](ans))
        cands.add(w[::-1])
        cands.discard(ans)
        cands = sorted(c for c in cands if c != ans)  # sorted: set order changes between runs
        rng.shuffle(cands)
        while len(cands) < 4:
            cands.append("".join(rng.sample(ans, len(ans))))
            cands = [c for c in dict.fromkeys(cands) if c != ans]
        o, a = shuffle_options(rng, ans, cands[:4])
        qs.append(dict(q=f"Follow the process from left to right. What comes out at the end?", note=LEGEND, figure=flow_svg(w, ops),
                       options=o, answer=a, explain="; ".join(steps) + "."))
    return qs


# ---------------------------------------------------------------- error checking
def error_checking(rng):
    qs = []

    def code():
        return f"{rng.choice('BCDFGHJKLMNPRSTVWXZ')}{rng.choice('BCDFGHJKLMNPRSTVWXZ')}-{rng.randint(1000, 9999)}-{rng.choice('ABCDEFGHJKLMNPRSTUVWXYZ')}"

    def mutate(s):
        i = rng.choice([k for k, ch in enumerate(s) if ch != "-"])
        ch = s[i]
        if ch.isdigit():
            new = rng.choice([d for d in "0123456789" if d != ch])
        else:
            new = rng.choice([d for d in "BCDFGHJKLMNPRSTVWXZ" if d != ch])
        return s[:i] + new + s[i + 1:]

    for n_err in [1, 2, 0, 3, 1, 2, 0, 1, 3, 2]:
        orig = [code() for _ in range(5)]
        copy = list(orig)
        bad = rng.sample(range(5), n_err)
        for i in bad:
            copy[i] = mutate(copy[i])
        table = {"caption": "Original and copy", "head": ["Line", "Original", "Copy"], "rows": [[i + 1, orig[i], copy[i]] for i in range(5)]}
        o = ["0", "1", "2", "3", "4"]
        qs.append(dict(table=table, q="How many lines in the copy contain an error?", options=o, answer=n_err, mono=True,
                       explain=("No line differs." if n_err == 0 else f"Line{'s' if n_err > 1 else ''} {', '.join(str(i + 1) for i in sorted(bad))} differ{'s' if n_err == 1 else ''} from the original.")))
    return qs


# ---------------------------------------------------------------- mechanical
def gears_svg(n, teeth=None):
    r = 26
    body = ""
    for i in range(n):
        cx = 36 + i * 2 * r
        body += f'<circle cx="{cx}" cy="40" r="{r - 1}" fill="#eef3f8" stroke="{INK}" stroke-width="2" stroke-dasharray="5 3"/>'
        body += f'<circle cx="{cx}" cy="40" r="4" fill="{INK}"/>'
        body += f'<text x="{cx}" y="88" font-size="14" font-family="sans-serif" text-anchor="middle" fill="{INK}">{L[i]}</text>'
    body += f'<path d="M 22 10 A 18 18 0 0 1 50 10" fill="none" stroke="#d9480f" stroke-width="2.5"/><polygon points="50,4 56,12 46,13" fill="#d9480f"/>'
    return svg(36 + (n - 1) * 2 * r + 36, 96, body)


def lever_svg(w1, d1, d2):
    body = f'<line x1="20" y1="50" x2="300" y2="50" stroke="{INK}" stroke-width="5"/>'
    body += f'<polygon points="160,52 148,80 172,80" fill="#9aa8b8" stroke="{INK}"/>'
    x1 = 160 - d1 * 30
    x2 = 160 + d2 * 30
    body += f'<rect x="{x1 - 14}" y="22" width="28" height="26" fill="#5b8fd1" stroke="{INK}"/><text x="{x1}" y="40" font-size="12" font-family="sans-serif" text-anchor="middle" fill="#fff">{w1} kg</text>'
    body += f'<rect x="{x2 - 14}" y="22" width="28" height="26" fill="#ffffff" stroke="{INK}" stroke-dasharray="4 3"/><text x="{x2}" y="40" font-size="14" font-family="sans-serif" text-anchor="middle" fill="{INK}">?</text>'
    body += f'<text x="{(x1 + 160) / 2}" y="68" font-size="12" font-family="sans-serif" text-anchor="middle" fill="{INK}">{d1} m</text>'
    body += f'<text x="{(x2 + 160) / 2}" y="68" font-size="12" font-family="sans-serif" text-anchor="middle" fill="{INK}">{d2} m</text>'
    return svg(320, 90, body)


def mechanical(rng):
    qs = []
    for n, target in [(3, 2), (4, 3), (5, 4), (6, 5)]:
        cw = target % 2 == 0
        o = ["Clockwise", "Anticlockwise", "It does not turn", "It turns both ways"]
        qs.append(dict(q=f"Gear A turns clockwise. The gears touch in a row. Which way does gear {L[target]} turn?", figure=gears_svg(n), options=o,
                       answer=0 if cw else 1,
                       explain=f"Touching gears turn in opposite directions, so the direction flips at every gear. Gear {L[target]} is {target} gears along, so it turns {'clockwise' if cw else 'anticlockwise'}."))
    for ta, tb, rpm in [(20, 40, 30), (45, 15, 10), (24, 36, 60)]:
        ans = rpm * ta / tb
        c = f"{ans:g} rpm"
        o, a = shuffle_options(rng, c, distinct(c, [f"{round(rpm * tb / ta, 1):g} rpm", f"{rpm:g} rpm", f"{ans * 2:g} rpm", f"{ans + 5:g} rpm", f"{ans + 10:g} rpm", f"{ans * 3:g} rpm"]))
        qs.append(dict(q=f"Gear A has {ta} teeth and turns at {rpm} revolutions per minute (rpm). It drives gear B, which has {tb} teeth. How fast does gear B turn?",
                       options=o, answer=a, explain=f"Teeth × speed is the same for both gears: {ta} × {rpm} = {tb} × speed of B, so B turns at {ta * rpm} ÷ {tb} = {ans:g} rpm."))
    for w1, d1, d2 in [(20, 3, 2), (12, 2, 4), (30, 1, 3)]:
        ans = w1 * d1 / d2
        c = f"{ans:g} kg"
        o, a = shuffle_options(rng, c, distinct(c, [f"{round(w1 * d2 / d1, 1):g} kg", f"{w1:g} kg", f"{ans + 10:g} kg", f"{w1 * d1 * d2:g} kg", f"{ans + 5:g} kg", f"{ans * 2:g} kg"]))
        qs.append(dict(q="The beam balances on the support in the middle. What weight is needed on the right to balance it?", figure=lever_svg(w1, d1, d2),
                       options=o, answer=a, explain=f"Weight × distance must be equal on both sides: {w1} × {d1} = ? × {d2}, so ? = {w1 * d1} ÷ {d2} = {ans:g} kg."))
    o = ["50 kg", "100 kg", "25 kg", "200 kg"]
    qs.append(dict(q="A 100 kg load hangs from a single movable pulley held by two rope sections. Ignoring friction and the pulley's weight, how much force (in kg) must you pull with?",
                   options=o, answer=0, explain="With one movable pulley, two rope sections share the load, so you pull with half: 50 kg."))
    return qs


# ---------------------------------------------------------------- deductive: ordering puzzles (solver-checked)
NAMES = ["Ava", "Ben", "Cara", "Dev", "Eli"]


def ordering(rng, n_puzzles):
    qs = []
    tries = 0
    while len(qs) < n_puzzles:
        tries += 1
        people = NAMES[:4] if len(qs) % 2 == 0 else NAMES[:5]
        perm = list(people)
        rng.shuffle(perm)
        pos = {p: i for i, p in enumerate(perm)}
        clues = []
        pool = []
        for a, b in itertools.permutations(people, 2):
            if pos[a] < pos[b]:
                pool.append((f"{a} finished ahead of {b}.", lambda q, a=a, b=b: q[a] < q[b]))
            if pos[a] == pos[b] - 1:
                pool.append((f"{a} finished directly ahead of {b}.", lambda q, a=a, b=b: q[a] == q[b] - 1))
        for p in people:
            if pos[p] not in (0, len(people) - 1):
                pool.append((f"{p} did not finish first or last.", lambda q, p=p: q[p] not in (0, len(people) - 1)))
        rng.shuffle(pool)
        for c in pool:
            clues.append(c)
            sols = [s for s in itertools.permutations(people) if all(f({x: i for i, x in enumerate(s)}) for _, f in clues)]
            if len(sols) == 1:
                break
        sols = [s for s in itertools.permutations(people) if all(f({x: i for i, x in enumerate(s)}) for _, f in clues)]
        if len(sols) != 1 or len(clues) > 5 or len(clues) < 3:
            continue
        place = rng.randint(1, len(people) - 2)
        ans = perm[place]
        ordinal = ["first", "second", "third", "fourth", "fifth"][place]
        o = list(people)
        if len(o) == 5:
            pass
        else:
            o = o + ["Cannot be determined"]
        qs.append(dict(q=f"{len(people)} people ran a race; there were no ties. " + " ".join(c for c, _ in clues) + f" Who finished {ordinal}?",
                       options=o, answer=o.index(ans),
                       explain=f"The only order that fits every clue is {', '.join(perm)}, so {ans} finished {ordinal}."))
    return qs


# ---------------------------------------------------------------- hand-written sections
VERBAL = [
    dict(passage="Apprenticeships combine paid work with structured training. In the United States, registered apprenticeships are approved by the Department of Labor or a state agency, and apprentices earn a wage that usually rises as their skills grow. Most programs last between one and six years. While construction trades have long relied on apprenticeships, programs now also exist in health care, information technology and manufacturing. Completing a registered program leads to a nationally recognized credential.",
         items=[("Apprentices are paid while they train.", 0, "The passage says apprenticeships combine paid work with training and apprentices earn a wage."),
                ("All apprenticeships last at least two years.", 1, "Most programs last between one and six years, so some last less than two."),
                ("Apprenticeships in health care pay more than those in construction.", 2, "The passage does not compare pay between fields."),
                ("A registered apprenticeship leads to a credential recognized across the country.", 0, "The last sentence says so.")]),
    dict(passage="Many people who change careers fear starting again at the bottom. In practice, skills such as managing a budget, training new staff or handling difficult customers carry over to many jobs. Employers often value these transferable skills as much as technical knowledge, especially for roles that involve working with people. However, some fields, such as nursing or electrical work, require a license, and no amount of related experience replaces the required training.",
         items=[("Every career change means starting again at the bottom.", 1, "The passage says transferable skills carry over, so this is false."),
                ("Electrical work requires a license.", 0, "The passage names electrical work as a field that requires a license."),
                ("Employers always value technical knowledge more than transferable skills.", 1, "The passage says employers often value transferable skills as much as technical knowledge."),
                ("Most career changers end up earning more than before.", 2, "The passage says nothing about pay after a change.")]),
    dict(passage="Remote work grew sharply in 2020 and has settled at a lower but still significant level. Jobs that can be done remotely tend to involve computers, written communication and little need for physical equipment. Workers often report saving commuting time and money, while some employers worry about collaboration and training new hires. Hybrid arrangements, where staff split their week between home and the office, have become a common compromise.",
         items=[("Remote work is now more common than it was in 2020.", 1, "The passage says it has settled at a lower level than its 2020 peak."),
                ("Jobs needing heavy physical equipment are less likely to be done remotely.", 0, "Remote jobs tend to need little physical equipment."),
                ("Hybrid work is the most common arrangement in every industry.", 2, "The passage only calls hybrid a common compromise; it gives no data by industry."),
                ("Some employers are concerned about training new hires remotely.", 0, "The passage says some employers worry about training new hires.")]),
]
TFC = ["True", "False", "Cannot say"]

CRITICAL = [
    ("Statement: “We should hire Jordan; she has ten years of experience in sales.” Which assumption does this statement make?",
     ["Experience in sales is relevant to the job.", "Jordan is the only applicant.", "Ten years is the longest experience of any applicant.", "Jordan wants the job more than others."], 0,
     "The argument only works if sales experience matters for the job. Nothing is assumed about other applicants."),
    ("All certified welders at the plant passed a safety course. Sam works at the plant and passed the safety course. What follows?",
     ["Sam is a certified welder.", "Sam is not a certified welder.", "Sam may or may not be a certified welder.", "Only welders take the safety course."], 2,
     "Welders passed the course, but the course may also be taken by others, so passing it does not prove Sam is a welder."),
    ("A company found that employees who used its training app got promoted more often. It concludes the app causes promotions. What is the main weakness?",
     ["The app may be expensive.", "More motivated employees may be more likely to both use the app and get promoted.", "Promotions are rare.", "Some employees do not own phones."], 1,
     "A link between two things does not prove one causes the other; motivation could drive both."),
    ("Argument: “The city should not fund a coding bootcamp because some graduates do not find tech jobs.” How strong is this argument?",
     ["Strong: any failure is a reason not to fund a program.", "Weak: no program succeeds for everyone; the share who find jobs and the cost matter more.", "Strong: tech jobs are hard to get.", "Weak: bootcamps are always free."], 1,
     "The fact that some graduates fail says little on its own. A good argument would compare outcomes and costs."),
    ("No part-time staff at the store work night shifts. Lee works night shifts at the store. What follows?",
     ["Lee is part-time.", "Lee is not part-time.", "Lee works days too.", "Nothing can be concluded."], 1,
     "If no part-time worker works nights, anyone who works nights is not part-time."),
    ("Statement: “Sales rose 20% after we changed the website, so the new design works.” Which of these, if true, most weakens the claim?",
     ["The new website uses brighter colors.", "A major competitor closed the same month the website changed.", "Customers said they liked the old website.", "The website cost a lot to change."], 1,
     "If a competitor closed, sales may have risen for that reason, not because of the design."),
    ("Some nurses work night shifts. All night-shift workers get a pay differential. Which must be true?",
     ["All nurses get a pay differential.", "Some nurses get a pay differential.", "No nurses get a pay differential.", "Only nurses get a pay differential."], 1,
     "The nurses who work nights are night-shift workers, so they get the differential; we know nothing about the other nurses."),
    ("A manager says: “Either we cut costs or we lose money this year.” Which reply points out the flaw in this reasoning?",
     ["Cutting costs is always painful.", "We could also raise revenue, so these are not the only two options.", "We lost money last year too.", "Costs are already low."], 1,
     "The statement presents two options as if there were no others (a false dilemma)."),
    ("Survey: 80% of people who answered an online poll on a job site said they want to change careers. What is the best conclusion?",
     ["80% of all workers want to change careers.", "Most people who answered this poll want to change careers; the result may not apply to all workers.", "Nobody likes their job.", "The poll proves careers are getting worse."], 1,
     "People who visit a job site and choose to answer a poll are not a random sample of workers, so the result describes only them."),
    ("If the report is finished by Friday, the team will present on Monday. The team did not present on Monday. What follows?",
     ["The report was finished by Friday.", "The report was not finished by Friday.", "The team will present on Tuesday.", "Nothing follows."], 1,
     "If finishing by Friday always leads to a Monday presentation, then no Monday presentation means the report was not finished by Friday."),
]

SJT = [
    ("You notice a coworker has made an error in a report that will go to a client tomorrow. What is the best response?",
     ["Fix it yourself without saying anything.", "Tell the coworker privately and offer to help fix it before it goes out.", "Tell your manager that your coworker made a mistake.", "Ignore it; it is not your report."], 1,
     "It catches the error in time, respects your coworker and keeps the client from seeing a mistake."),
    ("Your manager gives you a new urgent task, but you are already behind on another deadline. What do you do?",
     ["Work late every night without telling anyone.", "Do the new task and let the other deadline slip quietly.", "Explain both deadlines to your manager and ask which should come first.", "Refuse the new task."], 2,
     "Your manager can only set priorities with full information; agreeing a plan avoids a surprise missed deadline."),
    ("A customer is angry about a delay that was not your fault. What is the most effective first step?",
     ["Explain that it was another department's fault.", "Listen, acknowledge the frustration and tell them what you will do next.", "Offer a large refund straight away.", "Ask them to calm down before you help."], 1,
     "Acknowledging the problem and giving a clear next step calms most customers; blaming others does not help them."),
    ("You are new in a team and don't understand an instruction from your supervisor. What should you do?",
     ["Guess and hope it is right.", "Ask a coworker to do it for you.", "Ask your supervisor a short, specific question to clarify.", "Wait until someone notices."], 2,
     "A quick question costs little and prevents wasted work."),
    ("Two team members disagree loudly in a meeting about how to do a project. You are leading the meeting. What do you do?",
     ["End the meeting.", "Let them argue it out.", "Acknowledge both views, focus on the goal and agree a way to decide, such as a short trial or data.", "Choose the idea of the more senior person."], 2,
     "It keeps the discussion on the work and gives a fair way to decide."),
    ("You realize you made a mistake that cost your team a day of work. What is the best response?",
     ["Hope nobody finds out.", "Tell your manager promptly, explain what happened and suggest how to prevent it next time.", "Blame unclear instructions.", "Quietly work extra hours to make up the time."], 1,
     "Owning a mistake early builds trust and lets the team plan around it."),
    ("A coworker keeps asking you to cover their tasks, and your own work is suffering. What do you do?",
     ["Keep helping; refusing is rude.", "Complain about them to other coworkers.", "Politely explain your own workload and suggest they talk to the manager if they need help.", "Stop speaking to them."], 2,
     "It protects your work while staying respectful and pointing to a real solution."),
    ("You are offered training that would help your career, but it falls in a busy week for your team. What is best?",
     ["Go without telling anyone.", "Turn it down without asking.", "Discuss it with your manager and plan how your work will be covered.", "Ask a coworker to say you are sick."], 2,
     "It lets you grow while being fair to your team."),
]

SYLLOGISMS = [
    ("All electricians at the firm are licensed. Maria is an electrician at the firm. Which is true?", ["Maria is licensed.", "Maria is not licensed.", "Maria may not be licensed.", "Only Maria is licensed."], 0,
     "Maria belongs to a group in which everyone is licensed."),
    ("No interns can approve expenses. Some team members are interns. Which must be true?", ["No team members can approve expenses.", "Some team members cannot approve expenses.", "All team members are interns.", "Interns can approve some expenses."], 1,
     "The team members who are interns cannot approve expenses."),
    ("Some drivers are part-time. All part-time staff get a schedule each Friday. Which must be true?", ["All drivers get a schedule each Friday.", "Some drivers get a schedule each Friday.", "No drivers get a schedule each Friday.", "All part-time staff are drivers."], 1,
     "The part-time drivers get a schedule; nothing is known about the others."),
    ("All managers attend the Monday meeting. Pat attends the Monday meeting. Which is true?", ["Pat is a manager.", "Pat is not a manager.", "Pat may or may not be a manager.", "Only managers attend."], 2,
     "Other people may also attend, so attending does not prove Pat is a manager."),
]

ANALOGIES = [
    ("Doctor is to hospital as teacher is to …", ["school", "student", "book", "lesson"], 0, "A doctor works in a hospital; a teacher works in a school."),
    ("Hammer is to nail as screwdriver is to …", ["wood", "screw", "toolbox", "drill"], 1, "A hammer drives a nail; a screwdriver drives a screw."),
    ("Author is to book as composer is to …", ["piano", "song", "orchestra", "concert"], 1, "An author writes a book; a composer writes a song."),
    ("Thermometer is to temperature as scale is to …", ["weight", "kitchen", "number", "fish"], 0, "A thermometer measures temperature; a scale measures weight."),
    ("Seed is to tree as student is to …", ["teacher", "graduate", "school", "exam"], 1, "A seed grows into a tree; a student becomes a graduate."),
]


def tfc_items(passages):
    qs = []
    for p in passages:
        for text, a, why in p["items"]:
            qs.append(dict(passage=p["passage"], q=f"Based only on the passage: “{text}”", options=TFC, answer=a, explain=why))
    return qs


def mc_items(rows, shuffle=None):
    qs = []
    for q, opts, a, why in rows:
        if shuffle:
            ans = opts[a]
            o = list(opts)
            shuffle.shuffle(o)
            qs.append(dict(q=q, options=o, answer=o.index(ans), explain=why))
        else:
            qs.append(dict(q=q, options=list(opts), answer=a, explain=why))
    return qs


def main():
    tests = {}

    def add(id_, slug, name, minutes, about, features, qs):
        for i, q in enumerate(qs, 1):
            q["id"] = i
            assert 0 <= q["answer"] < len(q["options"]), (id_, q)
            assert len(set(q["options"])) == len(q["options"]), (id_, q["options"])
        tests[id_] = dict(slug=slug, name=name, minutes=minutes, about=about, features=features, questions=qs)

    add("numerical", "numerical-reasoning-test", "Numerical Reasoning Test", 15,
        "Read tables and work out percentages, totals, averages and ratios.",
        ["skill:Management of Financial Resources", "skill:Systems Analysis", "riasec:C"], numerical(random.Random(11)))
    add("verbal", "verbal-reasoning-test", "Verbal Reasoning Test", 10,
        "Read short passages and decide whether statements are true, false or cannot be told from the text.",
        ["skill:Persuasion", "skill:Instructing", "skill:Negotiation"], tfc_items(VERBAL))
    add("logical", "logical-reasoning-test", "Logical Reasoning Test", 12,
        "Work out what must be true from a set of facts: ordering puzzles and syllogisms.",
        ["skill:Complex Problem Solving", "skill:Judgment and Decision Making", "riasec:I"],
        ordering(random.Random(5), 8) + mc_items(SYLLOGISMS, random.Random(6)))
    add("series", "number-series-test", "Number Series Test", 10,
        "Find the rule in a series of numbers and choose the next number.",
        ["skill:Complex Problem Solving", "skill:Systems Analysis", "riasec:I"], number_series(random.Random(7), list(range(len(SERIES)))))
    add("abstract", "abstract-reasoning-test", "Abstract Reasoning Test", 12,
        "Spot the pattern in a series of figures and choose the one that comes next. No words or numbers needed.",
        ["skill:Systems Analysis", "skill:Programming", "riasec:I"], abstract(random.Random(9), list(range(len(ABSTRACT_RULES)))))
    add("spatial", "spatial-reasoning-test", "Spatial Reasoning Test", 8,
        "Turn shapes in your mind and tell a rotated shape from its mirror image.",
        ["skill:Technology Design", "skill:Installation", "riasec:R"], spatial(random.Random(3)))
    add("diagrammatic", "diagrammatic-reasoning-test", "Diagrammatic Reasoning Test", 10,
        "Follow a process of symbols that change a word, step by step.",
        ["skill:Programming", "skill:Systems Analysis", "skill:Operations Analysis"], diagrammatic(random.Random(4)))
    add("errors", "error-checking-test", "Error Checking Test", 8,
        "Compare codes with their copies and count the errors, quickly and accurately.",
        ["skill:Quality Control Analysis", "riasec:C", "attr:conscientiousness"], error_checking(random.Random(8)))
    add("mechanical", "mechanical-reasoning-test", "Mechanical Reasoning Test", 10,
        "Gears, levers and pulleys: apply basic mechanical principles.",
        ["skill:Repairing", "skill:Equipment Maintenance", "skill:Troubleshooting", "riasec:R"], mechanical(random.Random(12)))
    add("critical", "critical-thinking-test", "Critical Thinking Test", 12,
        "Spot assumptions, weak arguments and what really follows from the facts.",
        ["skill:Judgment and Decision Making", "skill:Complex Problem Solving", "skill:Systems Evaluation"], mc_items(CRITICAL, random.Random(13)))
    add("sjt", "situational-judgement-test", "Situational Judgement Test", 8,
        "Choose the most effective response to common workplace situations.",
        ["skill:Social Perceptiveness", "skill:Coordination", "skill:Service Orientation", "skill:Judgment and Decision Making"], mc_items(SJT, random.Random(14)))
    r = random.Random(21)
    mix = (
        number_series(r, [0, 3, 6, 9, 13])
        + abstract(r, [0, 2, 5, 9, 11])
        + mc_items(ANALOGIES, r)
        + ordering(random.Random(22), 3)
        + mc_items(SYLLOGISMS[:2], r)
    )
    add("reasoning", "reasoning-test", "General Reasoning Test", 20,
        "A mix of number series, figure patterns, word analogies and logic puzzles.",
        ["skill:Complex Problem Solving", "skill:Systems Analysis", "skill:Judgment and Decision Making", "riasec:I"], mix)

    out = {
        "_note": "Free practice tests with our own questions; not validated or normed, so results are a raw score, not an IQ or percentile. Generated by scripts/etl/build_aptitude.py (answers to generated questions are computed and checked in code). Career links: O*NET 31.0 elements, as in style-tests.json.",
        "tests": tests,
    }
    OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print({k: len(v["questions"]) for k, v in tests.items()})


if __name__ == "__main__":
    main()
