#!/usr/bin/env python3
"""
Parse the Personal Care & Devices & Support catalog (markdown format) and add
all products to medicines.json with professional sub-category grouping.

The catalog has 2 main categories:
  - Personal Care (## sub-categories)
  - Devices & Support (## sub-categories)

Sub-category pattern:
  - "Personal Care - <SubCategory>"
  - "Devices & Support - <SubCategory>"

### sub-headers (e.g., "Senior", "Sofped", "Shampoos") are ignored — products
are grouped under their parent ## sub-category.
"""
import json
import os
import re

RAW_FILE = "/home/z/my-project/scripts/raw_personal_care_devices.txt"
MEDICINES_PATH = "/home/z/my-project/src/lib/pharma/medicines.json"

with open(RAW_FILE, "r", encoding="utf-8") as f:
    content = f.read()

products = []
current_main_cat = None  # "Personal Care" or "Devices & Support"
current_sub_cat = None   # e.g., "Pregnancy & Ovulation Tests"

for line in content.split("\n"):
    line_stripped = line.strip()

    # Main category: # Personal Care  or  # Devices & Support (single #)
    m = re.match(r'^#\s+(.+)$', line_stripped)
    if m and not line_stripped.startswith("##"):
        cat = m.group(1).strip()
        if cat in ("Personal Care", "Devices & Support"):
            current_main_cat = cat
            current_sub_cat = None
        continue

    # Sub-category: ## Name
    m = re.match(r'^##\s+(.+)$', line_stripped)
    if m:
        sub = m.group(1).strip()
        # Skip the "---" separator lines which are captured as horizontal rules
        if sub == "---":
            continue
        current_sub_cat = sub
        continue

    # Sub-sub-category (###) — ignore, use parent sub-category
    if re.match(r'^###\s+', line_stripped):
        continue

    # Product: - product name
    m = re.match(r'^-\s+(.+)$', line_stripped)
    if m and current_main_cat and current_sub_cat:
        name = m.group(1).strip()
        products.append({
            "name": name,
            "main_cat": current_main_cat,
            "sub_cat": current_sub_cat,
        })

print(f"Total products parsed: {len(products)}")

# Deduplicate by (name, main_cat, sub_cat)
seen = set()
unique_products = []
for p in products:
    key = (p["name"].lower().strip(), p["main_cat"], p["sub_cat"])
    if key in seen:
        continue
    seen.add(key)
    unique_products.append(p)

print(f"After deduplication: {len(unique_products)} unique products")

# Assign full sub_category
for p in unique_products:
    p["sub_category"] = f"{p['main_cat']} - {p['sub_cat']}"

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
    # Pregnancy/feminine
    "first answer", "butterfly", "molped", "nofea eazy", "nofea", "sincere",
    "trust thicks", "trust", "mothercare", "daisy", "female comforts",
    "mother comforts", "butterfly mother",
    # Adult diapers
    "senior adult", "senior", "sofped", "double love", "armour", "leo adult",
    "leo", "evony",
    # Sexual wellness
    "ok gold", "ok dotted", "ok", "durex", "skyn", "pulse", "lifestyles",
    "josh", "ova gel",
    # Skin care
    "nivea", "ponds", "dermive", "silcio", "physiogel", "hydra fx",
    "skin aqua", "fair & lovely", "glow & lovely", "urelac-h", "saeed ghani",
    "vlcc", "forhans silkona", "forhans", "skin white", "vaseline",
    "the lotion by kure", "lubricare", "metafil", "garnier skin active",
    "garnier men", "garnier", "dari mooch", "acne soft", "delesh",
    "clariderm", "himalaya", "fair menz", "fute", "cetaphil",
    "bnb organic source", "bnb organic", "bnb acne", "bnb instant",
    "bnb vitamin c", "bnb rich", "bnb rice", "bnb", "mec acne", "maxdif",
    "u-veil", "spectra block", "sun pro-80", "solar max", "spectrum max",
    "sun off plus", "solaris", "purest solution", "loreal paris", "loreal",
    "cerulic", "cellcense", "the ordinary", "la roche-posay", "gluvit-s",
    "labello", "trendy", "aloe vera leaf", "tanako",
    "serne", "hemani", "boric", "skincare slim", "skincare", "skincare macho",
    # Soaps
    "glutamax", "sas care", "dettol", "palmolive", "lux", "megatar",
    "xelio", "elix", "broche",
    # Shampoos/hair
    "de-lice", "sebornil", "lifebuoy", "dove", "sunsilk", "pantene pro-v",
    "pantene", "english anti-lice", "english", "zn plus", "paramax",
    "meclay london", "nishman", "schwarzkopf", "almond hair", "organic hair",
    "hair plus",
    # Oral care
    "colgate", "sensodyne", "parodontax", "shield", "prodent", "protect abc",
    "protect smile", "protect", "enziclor", "benzyclor", "listerine", "nero",
    # Shaving
    "gillette", "treet femina", "treet", "veet", "philips",
    # Deodorants
    "markhor", "krone", "bold", "nivea powder",
    # Perfumes
    "bonanza",
    # Wipes
    "cool & cool", "cool and cool", "molli", "qarshi", "cotton buds",
    # Prickly heat
    "english prickly", "english antibacterial",
    # Other
    "medicare", "nurse", "gift card", "mortein",
    # Devices
    "accu chek", "accu-chek", "medisign", "certeza", "on-call", "evocheck",
    "benecheck", "omron", "omron m1", "m1 basic", "beurer", "microlife",
    "ame digital", "ame", "senior aneroid", "freestyle libre",
    "novo fine", "1cc shifa", "bd syringes", "bd", "novopen",
    "safety walker", "safety commode", "orthomed", "ortho med",
    "smart flamingo", "mana", "wrist support", "wrist splint",
    "ankle support", "bunion", "soft toe", "dvago", "gel heel",
    "elbow support", "mana elbow", "mana shoulder", "mana arm",
    "classic pill", "first choice", "energizer", "flash torch",
    "air humidifier",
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
    if "syrup" in nl or "suspension" in nl or "liquid" in nl or "emulsion" in nl or "lotion" in nl or "serum" in nl or "ampoule" in nl:
        return "Other"
    if "drop" in nl:
        return "Drop"
    if "tablet" in nl:
        return "Tablet"
    if "capsule" in nl:
        return "Capsule"
    if "sachet" in nl or "powder" in nl:
        return "Powder"
    if "cream" in nl or "gel" in nl or "ointment" in nl or "balm" in nl:
        return "Cream"
    if "soap" in nl or "bar" in nl:
        return "Other"
    if "shampoo" in nl or "conditioner" in nl or "bodywash" in nl or "body wash" in nl or "wash" in nl or "cleanser" in nl or "facewash" in nl:
        return "Other"
    if "oil" in nl:
        return "Other"
    if "spray" in nl or "deo" in nl or "perfume" in nl:
        return "Other"
    if "toothpaste" in nl or "tooth paste" in nl:
        return "Other"
    if "toothbrush" in nl or "tooth brush" in nl:
        return "Other"
    if "mouthwash" in nl or "mouth wash" in nl:
        return "Other"
    if "razor" in nl or "epilator" in nl:
        return "Other"
    if "pad" in nl or "napkin" in nl or "liner" in nl or "panty" in nl or "period pants" in nl:
        return "Other"
    if "diaper" in nl or "pull up" in nl or "pants" in nl:
        return "Other"
    if "condom" in nl:
        return "Other"
    if "wipe" in nl or "swab" in nl or "cotton" in nl:
        return "Other"
    if "monitor" in nl or "meter" in nl or "glucometer" in nl:
        return "Other"
    if "strip" in nl or "lancet" in nl or "needle" in nl or "syringe" in nl:
        return "Other"
    if "thermometer" in nl:
        return "Other"
    if "nebulizer" in nl or "sensor" in nl:
        return "Other"
    if "collar" in nl or "splint" in nl or "support" in nl or "brace" in nl:
        return "Other"
    if "walker" in nl or "chair" in nl or "sling" in nl:
        return "Other"
    if "socks" in nl or "stocking" in nl:
        return "Other"
    if "hearing aid" in nl or "scale" in nl or "oximeter" in nl or "humidifier" in nl:
        return "Other"
    if "steamer" in nl or "droper" in nl or "torch" in nl or "ball" in nl or "planner" in nl:
        return "Other"
    if "test" in nl:
        return "Other"
    if "lip balm" in nl:
        return "Other"
    return "Other"

def get_unit(name):
    nl = name.lower()
    if "ml" in nl:
        return "Bottle"
    if "strip" in nl or "box" in nl or "pack" in nl or "bottle" in nl or "pcs" in nl:
        return "Box"
    if "g" in nl and "mg" not in nl:
        return "Box"
    return "Box"

def get_pack_size(name):
    nl = name.lower()
    m = re.search(r'(\d+)\s*(?:g|gm|gram|grams|ml|mg|mcg|iu|pcs|strips|sachets|vials|lozenges|tablets|capsules|pack|wipes|lancets|needles)\b', nl)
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

# Show Personal Care & Devices sub-categories
pc_subcats = {}
ds_subcats = {}
for item in verify:
    sc = item.get("sub_category", "")
    if sc.startswith("Personal Care -"):
        if sc not in pc_subcats:
            pc_subcats[sc] = 0
        pc_subcats[sc] += 1
    elif sc.startswith("Devices & Support -"):
        if sc not in ds_subcats:
            ds_subcats[sc] = 0
        ds_subcats[sc] += 1

print(f"\nPersonal Care sub-categories ({sum(pc_subcats.values())} products):")
for k in sorted(pc_subcats.keys()):
    print(f"  {k}: {pc_subcats[k]}")

print(f"\nDevices & Support sub-categories ({sum(ds_subcats.values())} products):")
for k in sorted(ds_subcats.keys()):
    print(f"  {k}: {ds_subcats[k]}")
