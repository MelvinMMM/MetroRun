import urllib.request
import json
import os
import math

# Official colors and metadata
LINE_CONFIGS = {
    # Metros
    "1": {"name": "Ligne 1", "mode": "metro", "color": "#FFCD00", "textColor": "#000000", "avgInterstationSec": 95},
    "2": {"name": "Ligne 2", "mode": "metro", "color": "#0055C8", "textColor": "#FFFFFF", "avgInterstationSec": 90},
    "3": {"name": "Ligne 3", "mode": "metro", "color": "#6E6E00", "textColor": "#FFFFFF", "avgInterstationSec": 90},
    "3bis": {"name": "Ligne 3bis", "mode": "metro", "color": "#82C8E6", "textColor": "#000000", "avgInterstationSec": 80},
    "4": {"name": "Ligne 4", "mode": "metro", "color": "#A0006E", "textColor": "#FFFFFF", "avgInterstationSec": 90},
    "5": {"name": "Ligne 5", "mode": "metro", "color": "#FF5A00", "textColor": "#000000", "avgInterstationSec": 95},
    "6": {"name": "Ligne 6", "mode": "metro", "color": "#82DC73", "textColor": "#000000", "avgInterstationSec": 90},
    "7": {"name": "Ligne 7", "mode": "metro", "color": "#FF82B4", "textColor": "#000000", "avgInterstationSec": 100},
    "7bis": {"name": "Ligne 7bis", "mode": "metro", "color": "#82DC73", "textColor": "#000000", "avgInterstationSec": 85},
    "8": {"name": "Ligne 8", "mode": "metro", "color": "#D282BE", "textColor": "#000000", "avgInterstationSec": 95},
    "9": {"name": "Ligne 9", "mode": "metro", "color": "#D2D200", "textColor": "#000000", "avgInterstationSec": 95},
    "10": {"name": "Ligne 10", "mode": "metro", "color": "#DC9600", "textColor": "#000000", "avgInterstationSec": 95},
    "11": {"name": "Ligne 11", "mode": "metro", "color": "#6E491E", "textColor": "#FFFFFF", "avgInterstationSec": 95},
    "12": {"name": "Ligne 12", "mode": "metro", "color": "#00643C", "textColor": "#FFFFFF", "avgInterstationSec": 95},
    "13": {"name": "Ligne 13", "mode": "metro", "color": "#82C8E6", "textColor": "#000000", "avgInterstationSec": 100},
    "14": {"name": "Ligne 14", "mode": "metro", "color": "#640082", "textColor": "#FFFFFF", "avgInterstationSec": 75},
    # RER
    "A": {"name": "RER A", "mode": "rer", "color": "#FF1400", "textColor": "#FFFFFF", "avgInterstationSec": 150},
    "B": {"name": "RER B", "mode": "rer", "color": "#5291CE", "textColor": "#FFFFFF", "avgInterstationSec": 155},
    "C": {"name": "RER C", "mode": "rer", "color": "#FFCE00", "textColor": "#000000", "avgInterstationSec": 180},
    "D": {"name": "RER D", "mode": "rer", "color": "#00643C", "textColor": "#FFFFFF", "avgInterstationSec": 180},
    "E": {"name": "RER E", "mode": "rer", "color": "#A0006E", "textColor": "#FFFFFF", "avgInterstationSec": 160},
}

def fetch_all_idfm_stations():
    print("Fetching station data from IDFM Open Data API...")
    records = []
    offset = 0
    limit = 100
    while True:
        url = f"https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/emplacement-des-gares-idf/records?limit={limit}&offset={offset}&where=mode%20IN%20(%22METRO%22%2C%20%22RER%22)"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode())
                res = data.get("results", [])
                records.extend(res)
                if len(res) < limit or offset + limit >= data.get("total_count", 0):
                    break
                offset += limit
                print(f"  Fetched {len(records)} stations...")
        except Exception as e:
            print("Error while fetching:", e)
            break
    print(f"Total raw station records fetched: {len(records)}")
    return records

def process_data(records):
    # Group by line
    lines_dict = {}
    for code, conf in LINE_CONFIGS.items():
        lines_dict[code] = {
            "id": code,
            "code": code,
            "name": conf["name"],
            "mode": conf["mode"],
            "color": conf["color"],
            "textColor": conf["textColor"],
            "avgInterstationSec": conf["avgInterstationSec"],
            "stations": []
        }

    # Station registry for deduplication and transfer links
    all_stations_by_name = {}

    for r in records:
        raw_line = str(r.get("indice_lig") or "").strip().lower()
        # Normalization
        if raw_line in ("3b", "3bis"):
            line_code = "3bis"
        elif raw_line in ("7b", "7bis"):
            line_code = "7bis"
        else:
            line_code = raw_line.upper()

        if line_code not in lines_dict:
            continue

        name = r.get("nom_gares") or r.get("nom_iv") or "Station inconnue"
        name = name.strip()
        coords = r.get("geo_point_2d") or {}
        lat = coords.get("lat") or 0.0
        lon = coords.get("lon") or 0.0

        clean_id = f"{line_code}_{name.lower().replace(' ', '_').replace('-', '_').replace('\'', '_')}"

        st_obj = {
            "id": clean_id,
            "name": name,
            "line": line_code,
            "lat": lat,
            "lon": lon,
            "transfers": []
        }

        # Keep track in line
        lines_dict[line_code]["stations"].append(st_obj)

        if name not in all_stations_by_name:
            all_stations_by_name[name] = set()
        all_stations_by_name[name].add(line_code)

    # Sort stations geographically along the line orientation to give coherent ordered sequence
    for code, line in lines_dict.items():
        sts = line["stations"]
        # Deduplicate stations with same name on same line
        unique_sts = {}
        for s in sts:
            if s["name"] not in unique_sts:
                unique_sts[s["name"]] = s
        sts = list(unique_sts.values())

        # Determine line orientation (East-West vs North-South)
        if len(sts) >= 2:
            lons = [s["lon"] for s in sts if s["lon"] != 0]
            lats = [s["lat"] for s in sts if s["lat"] != 0]
            lon_span = max(lons) - min(lons) if lons else 0
            lat_span = max(lats) - min(lats) if lats else 0

            # Sort by primary axis
            if lon_span >= lat_span:
                sts.sort(key=lambda s: s["lon"])
            else:
                sts.sort(key=lambda s: s["lat"])

        # Populate transfers
        for s in sts:
            other_lines = sorted(list(all_stations_by_name.get(s["name"], set()) - {code}))
            s["transfers"] = other_lines

        line["stations"] = sts
        print(f"Line {code} ({line['name']}): {len(sts)} stations")

    output = {
        "version": "1.0",
        "generatedAt": "2026-11-23",
        "lines": lines_dict,
        "defaultTransferSec": 180, # 3 minutes standard transfer
        "complexHubsTransferSec": {
            "Châtelet": 360,
            "Châtelet - Les Halles": 360,
            "Gare de Lyon": 300,
            "Montparnasse-Bienvenüe": 360,
            "Saint-Lazare": 300,
            "Nation": 240,
            "Gare du Nord": 300,
            "République": 240
        }
    }
    return output

if __name__ == "__main__":
    records = fetch_all_idfm_stations()
    data = process_data(records)
    
    os.makedirs("src/data", exist_ok=True)
    out_path = "src/data/transit-data.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Data successfully generated and saved to {out_path} ({os.path.getsize(out_path)} bytes)")
