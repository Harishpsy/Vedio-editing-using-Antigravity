"""
Generates Complete_Narration_Script.docx, Storyboard.docx, and narration_plan.json
from Extracted_Source_Data.json for the 4-part connected Reels series.
"""
import json
import os
import re
from docx import Document

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC_JSON = os.path.join(BASE, "02_Content", "Extracted_Source_Data.json")
PLAN_JSON = os.path.join(BASE, "02_Content", "narration_plan.json")
SCRIPT_DOCX = os.path.join(BASE, "02_Content", "Complete_Narration_Script.docx")
STORYBOARD_DOCX = os.path.join(BASE, "02_Content", "Storyboard.docx")


def spoken_clean(text: str) -> str:
    if not text:
        return ""
    t = text
    t = re.sub(r"\bLt\.\s*General\b", "Lieutenant General", t)
    t = re.sub(r"\(Dr\.\)", "Doctor", t)
    t = re.sub(r"\bDr\.\s*", "Doctor ", t)
    t = t.replace("(Retired)", "Retired")
    t = t.replace("Bhararisain/ Gairsain(summer), Dehradun(Winter)", "Bhararisain Gairsain in summer, and Dehradun in winter")
    t = t.replace("Jammu(winter), Srinagar(summer )", "Jammu in winter, and Srinagar in summer")
    t = t.replace("Sri Vijaya Puram, Formerly known as Port Blair", "Sri Vijaya Puram, formerly known as Port Blair")
    t = t.replace("&", "and")
    return re.sub(r"\s+", " ", t).strip()


def state_narration(s: dict) -> str:
    name = spoken_clean(s["name"])
    cap = spoken_clean(s["capital"])
    cm = spoken_clean(s["chief_minister"])
    gov = spoken_clean(s["governor"])
    return f"{name}. Capital: {cap}. Chief Minister: {cm}. Governor: {gov}."


def ut_narration(u: dict) -> str:
    name = spoken_clean(u["name"])
    cap = spoken_clean(u["capital"])
    parts = [f"{name}. Capital: {cap}."]
    if u.get("chief_minister"):
        parts.append(f"Chief Minister: {spoken_clean(u['chief_minister'])}.")
    if u.get("governor_or_lg"):
        parts.append(f"Lieutenant Governor: {spoken_clean(u['governor_or_lg'])}.")
    if u.get("administrator"):
        parts.append(f"Administrator: {spoken_clean(u['administrator'])}.")
    return " ".join(parts)


def build_plan(data: dict) -> dict:
    states = data["states"]
    uts = data["union_territories"]

    def by_regions(regs):
        return [s for s in states if s["region"] in regs]

    p1_states = by_regions(["Northern India", "Central India"])
    p2_states = by_regions(["Western India", "Southern India"])
    p3_states = by_regions(["Eastern India", "North-Eastern India"])

    reels = [
        {
            "part": 1,
            "id": "Part_01",
            "title": "India at a Glance + Northern & Central India",
            "subtitle": "Part 01 of 04 • 7 States",
            "theme": "northern_central",
            "scenes": [
                {
                    "id": "p1_intro",
                    "type": "intro_3d",
                    "title": "Cinematic Intro — Earth to India",
                    "narration": "Chief Ministers and Governors of Indian States and Union Territories. Essential revision for Banking, SSC, and UPSC.",
                    "visual": "3D Earth rotating into India with glowing state boundaries & CareersCloud brand reveal.",
                    "lead_in": 0.35,
                    "tail_pad": 0.45,
                },
                {
                    "id": "p1_glance",
                    "type": "glance_3d",
                    "title": "India at a Glance",
                    "narration": "India comprises 28 States and 8 Union Territories. In Part 1, we cover Northern and Central India.",
                    "visual": "3D India map with animated counters: 28 States, 8 Union Territories, Northern & Central region highlight.",
                    "lead_in": 0.25,
                    "tail_pad": 0.40,
                },
                *[
                    {
                        "id": f"p1_s_{s['index']}",
                        "type": "state_card",
                        "title": f"{s['name']} ({s['region']})",
                        "data": s,
                        "narration": state_narration(s),
                        "visual": f"3D map zoom to {s['name']}, capital pin at {s['capital']}, floating glass card.",
                        "lead_in": 0.20,
                        "tail_pad": 0.40,
                    }
                    for s in p1_states
                ],
                {
                    "id": "p1_outro",
                    "type": "part_outro",
                    "title": "Continue to Part 02",
                    "narration": "Next in Part 2: Western and Southern India. Follow AffairsCloud for daily current affairs.",
                    "visual": "3D India map panning south-west + Part 02 preview badge + CareersCloud logo.",
                    "lead_in": 0.25,
                    "tail_pad": 0.90,
                },
            ],
        },
        {
            "part": 2,
            "id": "Part_02",
            "title": "Western & Southern India",
            "subtitle": "Part 02 of 04 • 9 States",
            "theme": "western_southern",
            "scenes": [
                {
                    "id": "p2_intro",
                    "type": "part_intro",
                    "title": "Part 02 Opening — Western & Southern India",
                    "narration": "Part 2: Chief Ministers and Governors of Western and Southern India.",
                    "visual": "3D India map highlighting Western & Southern states with Part 02 badge.",
                    "lead_in": 0.30,
                    "tail_pad": 0.40,
                },
                *[
                    {
                        "id": f"p2_s_{s['index']}",
                        "type": "state_card",
                        "title": f"{s['name']} ({s['region']})",
                        "data": s,
                        "narration": state_narration(s),
                        "visual": f"3D map zoom to {s['name']}, capital pin at {s['capital']}, kinetic editorial card.",
                        "lead_in": 0.20,
                        "tail_pad": 0.40,
                    }
                    for s in p2_states
                ],
                {
                    "id": "p2_outro",
                    "type": "part_outro",
                    "title": "Continue to Part 03",
                    "narration": "Next in Part 3: Eastern and North-Eastern India. Follow AffairsCloud to continue.",
                    "visual": "3D India map panning east + Part 03 preview badge + CareersCloud logo.",
                    "lead_in": 0.25,
                    "tail_pad": 0.90,
                },
            ],
        },
        {
            "part": 3,
            "id": "Part_03",
            "title": "Eastern & North-Eastern India",
            "subtitle": "Part 03 of 04 • 12 States",
            "theme": "eastern_northeast",
            "scenes": [
                {
                    "id": "p3_intro",
                    "type": "part_intro",
                    "title": "Part 03 Opening — Eastern & North-Eastern India",
                    "narration": "Part 3: Chief Ministers and Governors of Eastern and North-Eastern India.",
                    "visual": "3D India map highlighting Eastern & Seven-Sisters + Sikkim region with Part 03 badge.",
                    "lead_in": 0.30,
                    "tail_pad": 0.40,
                },
                *[
                    {
                        "id": f"p3_s_{s['index']}",
                        "type": "state_card",
                        "title": f"{s['name']} ({s['region']})",
                        "data": s,
                        "narration": state_narration(s),
                        "visual": f"3D map zoom to {s['name']}, capital pin at {s['capital']}, layered editorial card.",
                        "lead_in": 0.20,
                        "tail_pad": 0.40,
                    }
                    for s in p3_states
                ],
                {
                    "id": "p3_outro",
                    "type": "part_outro",
                    "title": "Continue to Part 04",
                    "narration": "Next in Part 4: All 8 Union Territories and Quick Revision. Follow AffairsCloud.",
                    "visual": "3D India map zoom out + Part 04 preview badge + CareersCloud logo.",
                    "lead_in": 0.25,
                    "tail_pad": 0.90,
                },
            ],
        },
        {
            "part": 4,
            "id": "Part_04",
            "title": "Union Territories & Quick Revision",
            "subtitle": "Part 04 of 04 • 8 UTs + Quiz",
            "theme": "union_territories",
            "scenes": [
                {
                    "id": "p4_intro",
                    "type": "part_intro",
                    "title": "Part 04 Opening — 8 Union Territories",
                    "narration": "Part 4: All 8 Union Territories of India, their capitals, Chief Ministers, Governors, and Administrators.",
                    "visual": "3D India map illuminating all 8 Union Territories with cyan location beacons.",
                    "lead_in": 0.30,
                    "tail_pad": 0.40,
                },
                *[
                    {
                        "id": f"p4_ut_{u['index']}",
                        "type": "ut_card",
                        "title": f"{u['name']} (Union Territory)",
                        "data": u,
                        "narration": ut_narration(u),
                        "visual": f"3D map focus on {u['name']}, capital pin at {u['capital']}, UT administrative badge.",
                        "lead_in": 0.20,
                        "tail_pad": 0.40,
                    }
                    for u in uts
                ],
                {
                    "id": "p4_revision",
                    "type": "revision_quiz",
                    "title": "Quick Revision Check",
                    "narration": "Quick Revision! Capital of Andaman and Nicobar Islands: Sri Vijaya Puram. Chief Minister of Delhi: Rekha Gupta. Governor of Tamil Nadu: Rajendra Vishwanath Arlekar.",
                    "visual": "3 animated exam flashcards with rapid-reveal answers.",
                    "lead_in": 0.25,
                    "tail_pad": 0.55,
                },
                {
                    "id": "p4_closing",
                    "type": "brand_closing",
                    "title": "AffairsCloud Brand Conclusion",
                    "narration": "AffairsCloud, your daily current affairs learning destination. Follow for more.",
                    "visual": "3D India illuminated across all 28 States & 8 UTs -> CareersCloud logo reveal.",
                    "lead_in": 0.25,
                    "tail_pad": 1.35,
                },
            ],
        },
    ]

    return {
        "series_title": "CMs & Governors of Indian States & Union Territories",
        "total_reels": len(reels),
        "total_states": len(states),
        "total_uts": len(uts),
        "reels": reels,
    }


def write_docx_outputs(plan: dict):
    # Complete_Narration_Script.docx
    sdoc = Document()
    sdoc.add_heading(plan["series_title"] + " — Complete Narration Script", level=0)
    for reel in plan["reels"]:
        sdoc.add_heading(f"Reel Part {reel['part']:02d}: {reel['title']} ({reel['subtitle']})", level=1)
        for sc in reel["scenes"]:
            p = sdoc.add_paragraph()
            p.add_run(f"[{sc['id']}] {sc['title']}\n").bold = True
            p.add_run(sc["narration"])
    sdoc.save(SCRIPT_DOCX)

    # Storyboard.docx
    bdoc = Document()
    bdoc.add_heading(plan["series_title"] + " — Production Storyboard", level=0)
    for reel in plan["reels"]:
        bdoc.add_heading(f"Reel Part {reel['part']:02d}: {reel['title']}", level=1)
        tbl = bdoc.add_table(rows=1, cols=4)
        hdr = tbl.rows[0].cells
        hdr[0].text = "Scene ID"
        hdr[1].text = "Section / Title"
        hdr[2].text = "Visual Direction (3D + 2D Motion)"
        hdr[3].text = "Narration"
        for sc in reel["scenes"]:
            row = tbl.add_row().cells
            row[0].text = sc["id"]
            row[1].text = sc["title"]
            row[2].text = sc["visual"]
            row[3].text = sc["narration"]
    bdoc.save(STORYBOARD_DOCX)


if __name__ == "__main__":
    with open(SRC_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)
    plan = build_plan(data)
    with open(PLAN_JSON, "w", encoding="utf-8") as f:
        json.dump(plan, f, indent=2, ensure_ascii=False)
    write_docx_outputs(plan)
    print(f"Generated {PLAN_JSON}, {SCRIPT_DOCX}, and {STORYBOARD_DOCX}")
    for r in plan["reels"]:
        print(f"  Part {r['part']:02d}: {len(r['scenes'])} scenes — {r['title']}")
