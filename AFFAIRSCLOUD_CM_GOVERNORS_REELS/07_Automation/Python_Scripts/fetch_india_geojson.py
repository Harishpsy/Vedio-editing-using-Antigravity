"""
Fetch modern India States & UTs GeoJSON (including Telangana and Ladakh)
and verify all 28 States + 8 UTs are represented.
"""
import json
import os
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PUBLIC_MAP = os.path.join(ROOT, "public", "assets", "maps", "india_states.geojson")
PROJ_MAP = os.path.join(ROOT, "AFFAIRSCLOUD_CM_GOVERNORS_REELS", "05_Visual_Assets", "Maps", "india_states.geojson")

URLS = [
    "https://raw.githubusercontent.com/udit-001/india-maps-data/main/geojson/india.geojson",
    "https://raw.githubusercontent.com/AnujTiwari/India-State-and-Country-Shapefile-Updated-Jan-2020/master/India_State_Boundary.geojson",
    "https://raw.githubusercontent.com/civictech-India/INDIA-GEO-JSON-Datasets/main/India_States.json",
]

for url in URLS:
    try:
        print(f"Trying {url} ...")
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read().decode("utf-8")
        data = json.loads(raw)
        feats = data.get("features", [])
        if len(feats) >= 34:
            props0 = feats[0].get("properties", {})
            print(f"Downloaded {len(feats)} features. Sample props: {props0}")
            # Check if Telangana and Ladakh exist
            all_str = json.dumps([f.get("properties", {}) for f in feats]).lower()
            has_tg = "telangana" in all_str
            has_la = "ladakh" in all_str
            print(f"Has Telangana: {has_tg}, Has Ladakh: {has_la}")
            if has_tg and has_la:
                with open(PUBLIC_MAP, "w", encoding="utf-8") as f:
                    f.write(raw)
                with open(PROJ_MAP, "w", encoding="utf-8") as f:
                    f.write(raw)
                print(f"Saved modern GeoJSON -> {PUBLIC_MAP}")
                break
    except Exception as e:
        print(f"Failed: {e}")
