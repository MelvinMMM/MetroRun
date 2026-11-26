import urllib.request
import urllib.parse
import json
import os
import math

LINE_META = {
    "1": {"name": "Ligne 1", "mode": "metro", "color": "#FFCD00"},
    "2": {"name": "Ligne 2", "mode": "metro", "color": "#0055C8"},
    "3": {"name": "Ligne 3", "mode": "metro", "color": "#6E6E00"},
    "3bis": {"name": "Ligne 3bis", "mode": "metro", "color": "#82C8E6"},
    "4": {"name": "Ligne 4", "mode": "metro", "color": "#A0006E"},
    "5": {"name": "Ligne 5", "mode": "metro", "color": "#FF5A00"},
    "6": {"name": "Ligne 6", "mode": "metro", "color": "#82DC73"},
    "7": {"name": "Ligne 7", "mode": "metro", "color": "#FF82B4"},
    "7bis": {"name": "Ligne 7bis", "mode": "metro", "color": "#82DC73"},
    "8": {"name": "Ligne 8", "mode": "metro", "color": "#D282BE"},
    "9": {"name": "Ligne 9", "mode": "metro", "color": "#D2D200"},
    "10": {"name": "Ligne 10", "mode": "metro", "color": "#DC9600"},
    "11": {"name": "Ligne 11", "mode": "metro", "color": "#6E491E"},
    "12": {"name": "Ligne 12", "mode": "metro", "color": "#00643C"},
    "13": {"name": "Ligne 13", "mode": "metro", "color": "#82C8E6"},
    "14": {"name": "Ligne 14", "mode": "metro", "color": "#640082"},
    "A": {"name": "RER A", "mode": "rer", "color": "#FF1400"},
    "B": {"name": "RER B", "mode": "rer", "color": "#5291CE"},
    "C": {"name": "RER C", "mode": "rer", "color": "#FFCE00"},
    "D": {"name": "RER D", "mode": "rer", "color": "#00643C"},
    "E": {"name": "RER E", "mode": "rer", "color": "#A0006E"},
}

def fetch_paginated(dataset, where_clause):
    records = []
    offset = 0
    limit = 100
    encoded_where = urllib.parse.quote(where_clause)
    while True:
        url = f"https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/{dataset}/records?limit={limit}&offset={offset}&where={encoded_where}"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode())
            res = data.get("results", [])
            records.extend(res)
            if len(res) < limit or offset + limit >= data.get("total_count", 0):
                break
            offset += limit
    return records

def normalize_line(raw):
    s = str(raw or "").strip().lower()
    if s in ("3b", "3bis"):
        return "3bis"
    if s in ("7b", "7bis"):
        return "7bis"
    u = s.upper()
    return u if u in LINE_META else None

def stitch_polylines(segments):
    """Chain touching polylines to reduce SVG path jumps and smooth dash animations."""
    chains = []
    pool = [list(seg) for seg in segments if len(seg) >= 2]
    tol = 1e-6

    def dist(p1, p2):
        return math.hypot(p1[0] - p2[0], p1[1] - p2[1])

    while pool:
        curr = pool.pop(0)
        changed = True
        while changed:
            changed = False
            for i, cand in enumerate(pool):
                if dist(curr[-1], cand[0]) < tol:
                    curr.extend(cand[1:])
                    pool.pop(i)
                    changed = True
                    break
                if dist(curr[-1], cand[-1]) < tol:
                    curr.extend(reversed(cand[:-1]))
                    pool.pop(i)
                    changed = True
                    break
                if dist(curr[0], cand[-1]) < tol:
                    curr = cand[:-1] + curr
                    pool.pop(i)
                    changed = True
                    break
                if dist(curr[0], cand[0]) < tol:
                    curr = list(reversed(cand[1:])) + curr
                    pool.pop(i)
                    changed = True
                    break
        chains.append(curr)
    return chains

def main():
    print("Fetching schematic traces...")
    traces = fetch_paginated(
        "traces-du-reseau-de-transport-ferre-dile-de-france-schematique",
        'mode IN ("METRO", "RER")'
    )
    print(f"Fetched {len(traces)} trace segments.")

    print("Fetching schematic stations (schema_gares-gf)...")
    gares = fetch_paginated(
        "schema_gares-gf",
        'mode IN ("METRO", "RER")'
    )
    print(f"Fetched {len(gares)} schematic stations.")

    # Extract raw segments grouped by line
    raw_by_line = {k: [] for k in LINE_META}
    all_pts = []
    metro_pts = []

    for r in traces:
        code = normalize_line(r.get("ligne"))
        if not code:
            continue
        geom = (r.get("geo_shape") or {}).get("geometry") or {}
        gtype = geom.get("type")
        coords = geom.get("coordinates") or []

        lines_list = [coords] if gtype == "LineString" else (coords if gtype == "MultiLineString" else [])
        for part in lines_list:
            pts = [(c[0], c[1]) for c in part if len(c) >= 2]
            if len(pts) >= 2:
                raw_by_line[code].append(pts)
                all_pts.extend(pts)
                if LINE_META[code]["mode"] == "metro":
                    metro_pts.extend(pts)

    min_lon = min(p[0] for p in all_pts)
    max_lon = max(p[0] for p in all_pts)
    min_lat = min(p[1] for p in all_pts)
    max_lat = max(p[1] for p in all_pts)

    lon_span = max_lon - min_lon
    lat_span = max_lat - min_lat
    scale_span = max(lon_span, lat_span)

    pad = 40.0
    canvas_size = 1000.0
    draw_size = canvas_size - 2 * pad
    offset_x = pad + (scale_span - lon_span) / 2 / scale_span * draw_size
    offset_y = pad + (scale_span - lat_span) / 2 / scale_span * draw_size

    def project(lon, lat):
        x = offset_x + ((lon - min_lon) / scale_span) * draw_size
        y = offset_y + ((max_lat - lat) / scale_span) * draw_size
        return round(x, 1), round(y, 1)

    # Compute tight Metro viewBox
    m_proj = [project(p[0], p[1]) for p in metro_pts]
    m_min_x = min(p[0] for p in m_proj) - 25
    m_max_x = max(p[0] for p in m_proj) + 25
    m_min_y = min(p[1] for p in m_proj) - 25
    m_max_y = max(p[1] for p in m_proj) + 25
    view_box_metro = f"{round(m_min_x, 1)} {round(m_min_y, 1)} {round(m_max_x - m_min_x, 1)} {round(m_max_y - m_min_y, 1)}"

    # Build compact SVG paths per line
    lines_out = []
    # Draw RER behind Metro so Metro lines pop cleanly on top
    draw_order = ["A", "B", "C", "D", "E", "1", "2", "3", "3bis", "4", "5", "6", "7", "7bis", "8", "9", "10", "11", "12", "13", "14"]

    for code in draw_order:
        chains = stitch_polylines(raw_by_line[code])
        d_parts = []
        for chain in chains:
            pts_proj = [project(p[0], p[1]) for p in chain]
            # Remove consecutive identical projected points
            dedup = [pts_proj[0]]
            for pt in pts_proj[1:]:
                if pt != dedup[-1]:
                    dedup.append(pt)
            if len(dedup) >= 2:
                cmds = [f"M{dedup[0][0]} {dedup[0][1]}"] + [f"L{p[0]} {p[1]}" for p in dedup[1:]]
                d_parts.append("".join(cmds))

        lines_out.append({
            "code": code,
            "name": LINE_META[code]["name"],
            "mode": LINE_META[code]["mode"],
            "color": LINE_META[code]["color"],
            "pathD": " ".join(d_parts),
        })

    # Build schematic station dots grouped by station name
    stations_by_key = {}
    for g in gares:
        code = normalize_line(g.get("indice_lig"))
        if not code:
            continue
        name = (g.get("nom_gare") or "").strip()
        pt = g.get("geo_point_2d")
        if not name or not pt:
            continue
        px, py = project(pt["lon"], pt["lat"])
        key = name.upper()
        if key not in stations_by_key:
            stations_by_key[key] = {
                "name": name.title(),
                "x": px,
                "y": py,
                "lines": set(),
                "isTerminus": g.get("terminus") == "1" or g.get("terminus") == 1,
            }
        stations_by_key[key]["lines"].add(code)

    stations_out = []
    for st in stations_by_key.values():
        lines_list = sorted(list(st["lines"]))
        # Keep only hubs (2+ lines) or metro stations to keep SVG super crisp & fast
        if len(lines_list) >= 2 or any(LINE_META[c]["mode"] == "metro" for c in lines_list):
            stations_out.append({
                "name": st["name"],
                "x": st["x"],
                "y": st["y"],
                "lines": lines_list,
                "isHub": len(lines_list) >= 2,
            })

    out = {
        "viewBoxAll": "0 0 1000 1000",
        "viewBoxMetro": view_box_metro,
        "lines": lines_out,
        "stations": stations_out,
    }

    os.makedirs("src/data", exist_ok=True)
    out_path = "src/data/schematic-map.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Saved {out_path} ({os.path.getsize(out_path)} bytes) | Metro viewBox: {view_box_metro} | Stations: {len(stations_out)}")

if __name__ == "__main__":
    main()
