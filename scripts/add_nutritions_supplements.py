#!/usr/bin/env python3
"""
Parse the Nutritions & Supplements catalog (markdown format) and add all products
to medicines.json with professional sub-category grouping.

Sub-category pattern: "Nutritions & Supplements - <SectionName>"
The catalog has 19 main sections. Sub-sections (#### headers) are consolidated
into their parent section for cleaner grouping.
"""
import json
import os
import re

RAW_FILE = "/home/z/my-project/scripts/raw_nutritions_supplements.txt"
MEDICINES_PATH = "/home/z/my-project/src/lib/pharma/medicines.json"

# Parse the markdown file
with open(RAW_FILE, "r", encoding="utf-8") as f:
    content = f.read()

products = []
current_main_section = None

for line in content.split("\n"):
    line_stripped = line.strip()

    # Main section: ### SECTION N: NAME
    m = re.match(r'^###\s+SECTION\s+\d+:\s+(.+)$', line_stripped)
    if m:
        current_main_section = m.group(1).strip()
        continue

    # Sub-section (####) — ignore, use parent section
    if re.match(r'^####\s+', line_stripped):
        continue

    # Product: - product name
    m = re.match(r'^-\s+(.+)$', line_stripped)
    if m and current_main_section:
        name = m.group(1).strip()
        # Skip the "*End of Catalog*" marker
        if name.startswith("*") or name.lower() == "end of catalog":
            continue
        products.append({
            "name": name,
            "section": current_main_section,
        })

print(f"Total products parsed: {len(products)}")

# Deduplicate by (name, section) — same product in different sections stays
seen = set()
unique_products = []
for p in products:
    key = (p["name"].lower().strip(), p["section"])
    if key in seen:
        continue
    seen.add(key)
    unique_products.append(p)

print(f"After deduplication: {len(unique_products)} unique products")

# Assign full sub_category
for p in unique_products:
    p["sub_category"] = f"Nutritions & Supplements - {p['section']}"

# Count by sub-category
sub_counts = {}
for p in unique_products:
    sub_counts[p["sub_category"]] = sub_counts.get(p["sub_category"], 0) + 1
print(f"\nSub-category distribution:")
for k in sorted(sub_counts.keys()):
    print(f"  {k}: {sub_counts[k]}")
print(f"\nTotal: {sum(sub_counts.values())}")

# ============================================================
# Extract manufacturer/brand from product name
# ============================================================
BRAND_PREFIXES = [
    "nutrilov", "nutrilovs",
    "livity", "glucerna", "ensure", "isocal", "neo-mune", "delish",
    "redoxon", "cac-1000", "berocca", "abocal",
    "centrum", "vitrum", "theragran", "optilets", "dayalets", "minvit",
    "multivo", "cerevit", "zeest mv", "zeest",
    "nutrifactor", "route 2 health",
    "hn neu-c", "hn l-qar", "hn neu-flex", "hn geriatric",
    "eventone-c", "d-max", "oslia", "sunvit", "delife", "rock-d", "d plus",
    "cal one-d", "osam-d",
    "neurobion", "neuromet", "herbiotics", "surbex", "polybion-z",
    "multibionta", "multibionta-m", "becefol",
    "evion", "sois", "folic acid", "folicity", "nutra folate",
    "qalsium-d", "chewcal", "calcium-p", "natures bounty", "healthaid",
    "kalv", "iberet", "fefolvit", "ferrocite",
    "normega", "triomega", "norcod", "everseas", "romega", "seven silver seas",
    "ovaza", "cq10", "coq10",
    "melatonin", "melatonix",
    "priorin", "gluta fair", "biotin", "hair aid", "maxzoom",
    "yummy gummy", "collagen-h", "collapep", "versus",
    "multipill", "marathon", "l-carnitine", "ytig",
    "fem-x", "factoron", "ovaflow", "pregnavon", "pregnalact",
    "alfabon", "metadetox", "rexomen", "white-vit", "laception",
    "ginseng", "gencell",
    "nurilax", "weltox", "diabeno",
    "lysovit", "vidaylin", "vidaylin-l", "lederplex", "bio grow",
    "atcoplex-z", "acetizer", "citograin",
    "cecon", "acd plus",
    "core c", "rejuva", "pinkofer", "movgen", "manace", "spore x",
    "maxtin plus",
    "boncal plus", "gebon plus", "oxashell", "bonide",
    "macushield",
    "relaximax", "vible", "cadik", "enz10", "livliv", "pat-4",
    "vita-nem", "picno plus", "oxiva", "carneel", "adn6", "comug",
    "nem-cll", "miura",
]

def extract_manufacturer(name):
    nl = name.lower().strip()
    for brand in BRAND_PREFIXES:
        if nl.startswith(brand.lower()):
            return " ".join(w.capitalize() for w in brand.split())
    # Fallback: first word capitalized
    words = name.strip().split()
    return words[0].capitalize() if words else "Generic"

for p in unique_products:
    p["manufacturer"] = extract_manufacturer(p["name"])

# ============================================================
# Determine dosage_form and unit
# ============================================================
def get_dosage_form(name):
    nl = name.lower()
    if "injection" in nl:
        return "Injection"
    if "syrup" in nl:
        return "Syrup"
    if "drop" in nl:
        return "Drop"
    if "sachet" in nl or "powder" in nl:
        return "Powder"
    if "capsule" in nl or "softgel" in nl or "caplet" in nl:
        return "Capsule"
    if "tablet" in nl or "tab " in nl or " effervescent" in nl:
        return "Tablet"
    if "gummies" in nl or "gummy" in nl:
        return "Other"
    if "bar" in nl:
        return "Other"
    if "cereal" in nl:
        return "Powder"
    if "milk powder" in nl or "supplement" in nl:
        return "Powder"
    return "Other"

def get_unit(name):
    nl = name.lower()
    if "bottle" in nl or "box" in nl or "strip" in nl or "pack" in nl:
        return "Box"
    if "ml" in nl:
        return "Bottle"
    if "g" in nl and "mg" not in nl:
        return "Box"
    return "Box"

def get_pack_size(name):
    nl = name.lower()
    m = re.search(r'(\d+)\s*(?:g|gm|gram|grams|ml|mg|mcg|iu|pcs|tablets|capsules|softgels|sachets|ampoules)\b', nl)
    if m:
        return int(m.group(1))
    return 1

for p in unique_products:
    p["dosage_form"] = get_dosage_form(p["name"])
    p["unit"] = get_unit(p["name"])
    p["pack_size_num"] = get_pack_size(p["name"])

# ============================================================
# Build Medicine objects and append to medicines.json
# ============================================================
with open(MEDICINES_PATH, "r", encoding="utf-8") as f:
    existing = json.load(f)

print(f"\nExisting products in medicines.json: {len(existing)}")

# Find max id
max_id = 0
for item in existing:
    iid = item.get("id", "")
    if iid.startswith("med-"):
        try:
            num = int(iid[4:])
            if num > max_id:
                max_id = num
        except ValueError:
            pass

next_id = max_id + 1
new_medicines = []
for p in unique_products:
    med = {
        "id": f"med-{next_id}",
        "name": p["name"],
        "generic_name": "",
        "brand": "",
        "category": "Other",
        "sub_category": p["sub_category"],
        "manufacturer": p["manufacturer"],
        "dosage_form": p["dosage_form"],
        "strength": "",
        "pack_size": p["pack_size_num"],
        "unit": p["unit"],
        "purchase_price": 0,
        "sale_price": 0,
        "mrp": 0,
        "tax_percentage": 0,
        "reorder_level": 10,
        "is_prescription_required": False,
        "is_controlled_substance": False,
        "storage_conditions": "",
        "total_stock": 0,
        "nearest_expiry": "",
        "status": "active"
    }
    new_medicines.append(med)
    next_id += 1

print(f"New products to add: {len(new_medicines)}")

# Append
all_data = existing + new_medicines
with open(MEDICINES_PATH, "w", encoding="utf-8") as f:
    json.dump(all_data, f, ensure_ascii=False, separators=(",", ":"))

print(f"Total products after append: {len(all_data)}")

# Verify
with open(MEDICINES_PATH, "r", encoding="utf-8") as f:
    verify = json.load(f)
print(f"\nVerification — total products: {len(verify)}")

# Show Nutritions & Supplements sub-categories
subcats = {}
for item in verify:
    sc = item.get("sub_category", "")
    if sc.startswith("Nutritions & Supplements"):
        if sc not in subcats:
            subcats[sc] = 0
        subcats[sc] += 1
print(f"\nNutritions & Supplements sub-categories:")
for k in sorted(subcats.keys()):
    print(f"  {k}: {subcats[k]}")
print(f"Total Nutritions & Supplements products: {sum(subcats.values())}")

# Show samples
print(f"\n--- Sample products per sub-category ---")
for sub in sorted(subcats.keys()):
    print(f"\n  [{sub}]")
    samples = [p for p in new_medicines if p["sub_category"] == sub][:4]
    for s in samples:
        print(f"    {s['name']} | {s['manufacturer']}")
