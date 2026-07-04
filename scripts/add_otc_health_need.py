#!/usr/bin/env python3
"""
Parse the OTC & Health Need catalog and add all products to medicines.json.

Format:
- "SECTION N: NAME" lines are main category headers
- Lines like "Syrups & Suspensions", "Tablets & Capsules" etc. are sub-section headers
- Product lines contain actual product names (with lowercase letters, numbers, units)
- Blank lines separate products

Sub-category pattern: "OTC & Health Need - <SectionName>"
We group by the 5 main sections, ignoring sub-section headers.
"""
import json
import os
import re

RAW_FILE = "/home/z/my-project/scripts/raw_otc_health_need.txt"
MEDICINES_PATH = "/home/z/my-project/src/lib/pharma/medicines.json"

with open(RAW_FILE, "r", encoding="utf-8") as f:
    lines = [l.rstrip("\n") for l in f.readlines()]

# Known header lines that are NOT products (sub-section headers + meta)
SUBSECTION_HEADERS = {
    "Syrups & Suspensions", "Tablets & Capsules", "Sachets (Powders)",
    "Herbal/Fiber", "Tablets (Adults)", "Suspensions & Liquids (Pediatric)",
    "Topical Gels & Creams", "Syrups", "Sachets & Powders",
    "Tablets & Lozenges", "Nasal Drops & Sprays", "Balms, Rubs & Inhalers",
    "Oral Rehydration Solutions (ORS)", "Anti-Diarrheal & Probiotics",
    "Anti-Emetics", "Zinc Supplements", "Antiseptics & Disinfectants",
    "Ointments & Creams", "Bandages & Dressings", "Cotton & Gauze",
    "Tapes & Adhesives", "Other First Aid Supplies",
}

META_HEADERS = {
    "OTC AND HEALTH NEED", "Complete Product Catalog",
}

products = []
current_section = None

for line in lines:
    line_stripped = line.strip()
    if not line_stripped:
        continue

    # Main section: SECTION N: NAME
    m = re.match(r'^SECTION\s+\d+:\s+(.+)$', line_stripped, re.IGNORECASE)
    if m:
        current_section = m.group(1).strip()
        continue

    # Skip meta headers
    if line_stripped.upper() in {h.upper() for h in META_HEADERS}:
        continue

    # Skip sub-section headers
    if line_stripped in SUBSECTION_HEADERS:
        continue

    # This is a product line
    if current_section:
        products.append({
            "name": line_stripped,
            "section": current_section,
        })

print(f"Total products parsed: {len(products)}")

# Deduplicate by (name, section)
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
    p["sub_category"] = f"OTC & Health Need - {p['section']}"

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
    # Acidity
    "gaviscon", "mucaine", "digas", "duphalac", "cremaffin", "lacasil",
    "prulax", "fibo", "floracid", "norcid", "kolac", "lagita", "clocid",
    "trisil", "hilgas", "blisscarma", "skilax", "procolic", "colibid",
    "wholly", "medics digas", "medics", "peridots", "bismol",
    "eno", "citro soda", "citrosoda", "fibrocol", "hashmi", "ispaghol",
    # Pain & fever
    "panadol", "calpol", "febrol", "perfect paracetamol", "disprin",
    "brufen", "ponstan", "mefnac", "zopan", "dicloran", "annuva", "artifen",
    "froben", "mobikare", "maxit", "tramapar", "calfina", "darvin",
    "dolor", "tempramine",
    "voltral", "diclofect", "deep heat", "dvago", "nadard", "rumol",
    # Cough & cold
    "coferb", "prospan", "arinac", "kroff", "olcuf", "cofsome", "corex-d",
    "hylixia", "cofif", "herbituss", "woodwards", "actalin", "linkus",
    "covy", "hn latos", "hamdard suduri", "hamdard infuza", "hamdard sualin",
    "hamdard", "sharbat toot", "sharbat banafsha", "nutrifactor qmint",
    "medics tooth", "antial", "lorin-nsa",
    "qarshi johar", "qarshi", "insty",
    "cosome", "pulmonol", "strepsils", "herbion",
    "jardim", "xylor", "victrin", "lorasim",
    "norsaline-p", "xynosine",
    "baby balm",
    # Diarrhea
    "peditral", "osmolar", "low osmolar", "paedicare", "orp",
    "smecta", "enterogermina", "entox-p", "actiflor",
    "gravinate", "zincday", "neo q-plex", "q-palgite",
    # First aid
    "pyodine", "hydrogen peroxide", "oxoferin", "tincture benzoin",
    "polyfax", "mycitracin", "cicatrin", "burnaid", "quench", "bactigras",
    "saniplast", "opsite", "paragon plaster", "paragon",
    "ki cotton", "ki gauze", "ki surgical", "sfs cotton",
    "nitto", "surgical tape",
    "saniderm", "safety alcohol", "safety cooling",
    "medicare cooling", "medicare hot", "medicare",
    "hot water bottle",
]

def extract_manufacturer(name):
    nl = name.lower().strip()
    for brand in BRAND_PREFIXES:
        if nl.startswith(brand.lower()):
            return " ".join(w.capitalize() for w in brand.split())
    words = name.strip().split()
    return words[0].capitalize() if words else "Generic"

for p in unique_products:
    p["manufacturer"] = extract_manufacturer(p["name"])

# ============================================================
# Determine dosage_form and unit
# ============================================================
def get_dosage_form(name):
    nl = name.lower()
    if "syrup" in nl or "suspension" in nl or "liquid" in nl or "emulsion" in nl or "mixture" in nl or "sharbat" in nl:
        return "Syrup"
    if "drop" in nl:
        return "Drop"
    if "tablet" in nl or "lozenge" in nl:
        return "Tablet"
    if "capsule" in nl:
        return "Capsule"
    if "sachet" in nl or "powder" in nl or "husk" in nl or "jar" in nl:
        return "Powder"
    if "cream" in nl or "gel" in nl or "ointment" in nl or "balm" in nl or "emulgel" in nl:
        return "Cream"
    if "solution" in nl or "scrub" in nl:
        return "Other"
    if "bandage" in nl or "dressing" in nl or "plaster" in nl or "tape" in nl or "patch" in nl or "swab" in nl:
        return "Other"
    if "cotton" in nl or "gauze" in nl or "roll" in nl:
        return "Other"
    if "inhaler" in nl:
        return "Inhaler"
    if "bottle" in nl or "pack" in nl:
        return "Other"
    return "Other"

def get_unit(name):
    nl = name.lower()
    if "ml" in nl:
        return "Bottle"
    if "strip" in nl or "box" in nl or "pack" in nl or "bottle" in nl:
        return "Box"
    if "g" in nl and "mg" not in nl:
        return "Box"
    return "Box"

def get_pack_size(name):
    nl = name.lower()
    m = re.search(r'(\d+)\s*(?:g|gm|gram|grams|ml|mg|mcg|pcs|strips|sachets|vials|lozenges|tablets|capsules)\b', nl)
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

# Show OTC & Health Need sub-categories
subcats = {}
for item in verify:
    sc = item.get("sub_category", "")
    if sc.startswith("OTC & Health Need"):
        if sc not in subcats:
            subcats[sc] = 0
        subcats[sc] += 1
print(f"\nOTC & Health Need sub-categories:")
for k in sorted(subcats.keys()):
    print(f"  {k}: {subcats[k]}")
print(f"Total OTC & Health Need products: {sum(subcats.values())}")

# Show samples
print(f"\n--- Sample products per sub-category ---")
for sub in sorted(subcats.keys()):
    print(f"\n  [{sub}]")
    samples = [p for p in new_medicines if p["sub_category"] == sub][:5]
    for s in samples:
        print(f"    {s['name']} | {s['manufacturer']}")
