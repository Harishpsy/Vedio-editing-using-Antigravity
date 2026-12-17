"""
Reusable DOCX Extractor & Validator for AffairsCloud Educational Reels Pipeline.
Extracts State/UT tables from a DOCX file, preserves exact source strings,
assigns geographical regions, validates counts/fields, and outputs structured JSON.
"""
import json
import os
import re
import sys
from docx import Document

DEFAULT_DOCX = r"c:\Users\Lenovo Desktop 03\Downloads\CM & Governors 2026 (1).docx"
OUT_JSON = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "02_Content",
    "Extracted_Source_Data.json",
)

# Geographical grouping of all 28 Indian States (exact coverage, no omissions/duplicates)
REGION_MAP = {
    # Part 1: Northern & Central India
    "Himachal Pradesh": "Northern India",
    "Punjab": "Northern India",
    "Uttarakhand": "Northern India",
    "Haryana": "Northern India",
    "Uttar Pradesh": "Northern India",
    "Madhya Pradesh": "Central India",
    "Chhattisgarh": "Central India",
    # Part 2: Western & Southern India
    "Rajasthan": "Western India",
    "Gujarat": "Western India",
    "Maharashtra": "Western India",
    "Goa": "Western India",
    "Andhra Pradesh": "Southern India",
    "Telangana": "Southern India",
    "Karnataka": "Southern India",
    "Keralam": "Southern India",
    "Kerala": "Southern India",
    "Tamil Nadu": "Southern India",
    # Part 3: Eastern & North-Eastern India
    "Bihar": "Eastern India",
    "Jharkhand": "Eastern India",
    "Odisha": "Eastern India",
    "West Bengal": "Eastern India",
    "Sikkim": "North-Eastern India",
    "Arunachal Pradesh": "North-Eastern India",
    "Assam": "North-Eastern India",
    "Manipur": "North-Eastern India",
    "Meghalaya": "North-Eastern India",
    "Mizoram": "North-Eastern India",
    "Nagaland": "North-Eastern India",
    "Tripura": "North-Eastern India",
}


def clean_cell(text: str) -> str:
    # Collapse internal newlines/multiple spaces while preserving exact wording & punctuation
    return re.sub(r"\s+", " ", text.replace("\xa0", " ")).strip().rstrip(",")


def extract_docx(docx_path: str) -> dict:
    doc = Document(docx_path)
    title = ""
    intro = []
    for p in doc.paragraphs:
        t = clean_cell(p.text)
        if t:
            if not title:
                title = t
            else:
                intro.append(t)

    states = []
    union_territories = []
    validation_flags = []

    for t_idx, table in enumerate(doc.tables):
        if not table.rows:
            continue
        headers = [clean_cell(c.text).lower() for c in table.rows[0].cells]
        # Skip empty separator tables (like the blank 1-row table at top of page 3)
        if not any(headers):
            continue

        if "state" in headers[0]:
            for r_idx, row in enumerate(table.rows[1:], start=1):
                cells = [clean_cell(c.text) for c in row.cells]
                if not any(cells):
                    continue
                name, capital, cm, governor = (cells + ["", "", "", ""])[:4]
                region = REGION_MAP.get(name, "Unknown")
                if region == "Unknown":
                    validation_flags.append(f"State '{name}' not mapped to a region.")
                if not capital or not cm or not governor:
                    validation_flags.append(f"State '{name}' has missing field(s): {cells}")
                states.append({
                    "index": len(states) + 1,
                    "type": "State",
                    "name": name,
                    "region": region,
                    "capital": capital,
                    "chief_minister": cm,
                    "governor": governor,
                    "administrator": None,
                })

        elif "union territory" in headers[0]:
            for r_idx, row in enumerate(table.rows[1:], start=1):
                cells = [clean_cell(c.text) for c in row.cells]
                if not any(cells):
                    continue
                ut_name, capital, cm, governor, admin = (cells + ["", "", "", "", ""])[:5]

                def norm_dash(v: str):
                    return None if v in ("", "-", "–", "—") else v

                cm_val = norm_dash(cm)
                gov_val = norm_dash(governor)
                adm_val = norm_dash(admin)

                if not ut_name or not capital:
                    validation_flags.append(f"UT '{ut_name}' missing name or capital.")
                if not gov_val and not adm_val:
                    validation_flags.append(f"UT '{ut_name}' has neither Governor/LG nor Administrator.")

                union_territories.append({
                    "index": len(union_territories) + 1,
                    "type": "Union Territory",
                    "name": ut_name,
                    "region": "Union Territories",
                    "capital": capital,
                    "chief_minister": cm_val,
                    "governor_or_lg": gov_val,
                    "administrator": adm_val,
                })

    if len(states) != 28:
        validation_flags.append(f"Expected 28 states, found {len(states)}")
    if len(union_territories) != 8:
        validation_flags.append(f"Expected 8 union territories, found {len(union_territories)}")

    return {
        "source_file": os.path.basename(docx_path),
        "title": title,
        "intro_lines": intro,
        "counts": {
            "states": len(states),
            "union_territories": len(union_territories),
            "total": len(states) + len(union_territories),
        },
        "validation_flags": validation_flags,
        "states": states,
        "union_territories": union_territories,
    }


if __name__ == "__main__":
    src = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_DOCX
    out = sys.argv[2] if len(sys.argv) > 2 else OUT_JSON
    data = extract_docx(src)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"Extracted {data['counts']['states']} states and {data['counts']['union_territories']} UTs -> {out}")
    if data["validation_flags"]:
        print("VALIDATION FLAGS:")
        for fl in data["validation_flags"]:
            print("  -", fl)
    else:
        print("Validation: 100% PASS (28 States + 8 UTs, zero missing fields).")
