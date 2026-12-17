"""
Dissolve 760-district India GeoJSON into 36 clean, simplified State/UT polygons
so Remotion 2D/3D maps render smoothly at 30 FPS with exact state boundaries.
"""
import json
import os
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
IN_GEO = os.path.join(ROOT, "public", "assets", "maps", "india_states.geojson")
OUT_GEO = os.path.join(ROOT, "src", "data", "indiaStatesGeo.json")
PROJ_GEO = os.path.join(ROOT, "AFFAIRSCLOUD_CM_GOVERNORS_REELS", "05_Visual_Assets", "Maps", "india_states_36.geojson")

# Map GeoJSON st_nm values to canonical DOCX names
CANONICAL = {
    "Andaman & Nicobar": "Andaman & Nicobar Islands",
    "Andaman and Nicobar": "Andaman & Nicobar Islands",
    "Arunachal Pradesh": "Arunachal Pradesh",
    "Dadra and Nagar Haveli and Daman and Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "Daman and Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "Dadra and Nagar Haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "NCT of Delhi": "Delhi",
    "Delhi": "Delhi",
    "Jammu and Kashmir": "Jammu & Kashmir",
    "Jammu & Kashmir": "Jammu & Kashmir",
    "Kerala": "Keralam",
    "Odisha": "Odisha",
    "Orissa": "Odisha",
    "Puducherry": "Puducherry",
    "Pondicherry": "Puducherry",
    "Uttarakhand": "Uttarakhand",
    "Uttaranchal": "Uttarakhand",
}


def main():
    with open(IN_GEO, "r", encoding="utf-8") as f:
        data = json.load(f)

    groups = {}
    for feat in data["features"]:
        st = feat["properties"].get("st_nm") or feat["properties"].get("NAME_1") or "Unknown"
        st = CANONICAL.get(st, st)
        geom = shape(feat["geometry"])
        if not geom.is_valid:
            geom = geom.buffer(0)
        groups.setdefault(st, []).append(geom)

    out_features = []
    for st_name in sorted(groups.keys()):
        merged = unary_union(groups[st_name]).simplify(0.035, preserve_topology=True)
        out_features.append({
            "type": "Feature",
            "properties": {"name": st_name},
            "geometry": mapping(merged),
        })

    out_obj = {"type": "FeatureCollection", "features": out_features}
    with open(OUT_GEO, "w", encoding="utf-8") as f:
        json.dump(out_obj, f, separators=(",", ":"))
    with open(PROJ_GEO, "w", encoding="utf-8") as f:
        json.dump(out_obj, f, separators=(",", ":"))

    sz_kb = os.path.getsize(OUT_GEO) // 1024
    print(f"Dissolved into {len(out_features)} state/UT polygons ({sz_kb} KB) -> {OUT_GEO}")
    print("Names:", [f["properties"]["name"] for f in out_features])


if __name__ == "__main__":
    main()
