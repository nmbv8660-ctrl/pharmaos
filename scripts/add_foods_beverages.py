#!/usr/bin/env python3
"""
Parse the Foods & Beverages catalog (markdown format) and add all products
to medicines.json with professional sub-category grouping.

Sub-category pattern: "Foods & Beverages - <SubCategory>"
  - Foods & Beverages - Beverages
  - Foods & Beverages - Biscuits
  - Foods & Beverages - Cakes & Wafers
  - Foods & Beverages - Cereals
  - Foods & Beverages - Dairy
  - Foods & Beverages - Protein Bars
  - Foods & Beverages - Chocolate & Confectionary
  - Foods & Beverages - Honey & Oils
  - Foods & Beverages - Snacks
  - Foods & Beverages - Tea & Coffee

Each product: Name + Manufacturer + sub_category filled. Price/Stock/Expiry blank.
"""
import json
import os
import re

RAW_FILE = "/home/z/my-project/scripts/raw_foods_beverages.txt"
MEDICINES_PATH = "/home/z/my-project/src/lib/pharma/medicines.json"

# Parse the markdown file
with open(RAW_FILE, "r", encoding="utf-8") as f:
    content = f.read()

products = []
current_main_cat = None
current_sub_cat = None

for line in content.split("\n"):
    line_stripped = line.strip()

    # Main category: ### CATEGORY N: NAME
    m = re.match(r'^###\s+CATEGORY\s+\d+:\s+(.+)$', line_stripped)
    if m:
        current_main_cat = m.group(1).strip()
        current_sub_cat = None  # reset sub-category (some main cats have no sub-cats)
        continue

    # Sub-category: #### SubName
    m = re.match(r'^####\s+(.+)$', line_stripped)
    if m:
        current_sub_cat = m.group(1).strip()
        continue

    # Product: - product name
    m = re.match(r'^-\s+(.+)$', line_stripped)
    if m:
        name = m.group(1).strip()
        # Determine which sub-category to use
        sub_cat = current_sub_cat if current_sub_cat else current_main_cat
        if sub_cat:
            products.append({
                "name": name,
                "sub_cat_raw": sub_cat,
            })

print(f"Total products parsed: {len(products)}")

# Deduplicate by name (case-insensitive), keeping first occurrence
seen = set()
unique_products = []
for p in products:
    key = p["name"].lower().strip()
    if key in seen:
        continue
    seen.add(key)
    unique_products.append(p)

print(f"After deduplication: {len(unique_products)} unique products")

# Assign full sub_category: "Foods & Beverages - <SubCat>"
for p in unique_products:
    p["sub_category"] = f"Foods & Beverages - {p['sub_cat_raw']}"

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
    # Beverages
    "glaxose-d", "sting", "gatorade", "milo", "pakola", "nestle", "quice",
    "slice", "fruit nation", "lush", "tang", "hamdard", "aquafina",
    "pepsi", "7up", "mountain dew", "mirinda",
    # Biscuits
    "lu", "bisconni", "bismark", "candyland", "vienna", "krunchees",
    "candy shandy", "bisconi",
    # Cakes & Wafers
    "hilal", "baketime", "american kuisine", "loacker", "tiffany",
    # Cereals
    "nutrilov", "nutrilovs",
    # Chocolate & Confectionary
    "cadbury", "mabel", "bounty", "topfer", "mars", "b&b",
    "jojo", "softmints", "smiles", "freshup", "ting zing", "mentos",
    "sams garden", "chupa chup", "wonder egg", "fox", "track", "happy bon",
    "a-k",
    # Honey & Oils
    "alshifa", "the natural swat", "hemani", "hamdard", "mundial",
    "filippo beria",
    # Snacks
    "kurkure", "lays", "kracks", "pringles", "macho nachos",
    "kernel pop", "k.pop", "pop angels",
    # Tea & Coffee
    "canderel", "stevo", "ahmad", "nescafe", "everyday",
]

def extract_manufacturer(name):
    nl = name.lower().strip()
    for brand in BRAND_PREFIXES:
        if nl.startswith(brand.lower()):
            # Capitalize brand properly
            return brand.split()[0].capitalize() + (" " + " ".join(brand.split()[1:]) if len(brand.split()) > 1 else "")
    # Fallback: first word
    words = name.strip().split()
    return words[0].capitalize() if words else "Generic"

for p in unique_products:
    p["manufacturer"] = extract_manufacturer(p["name"])

# ============================================================
# Determine dosage_form and unit based on product type
# ============================================================
def get_dosage_form(name):
    n = name.lower()
    if any(k in n for k in ["biscuit", "cookie", "wafer", "cake", "slice", "muffill", "brownie", "cereal", "granola", "bar", "chocolate", "candy", "gum", "marshmallow", "lollipop", "popcorn", "chips", "nachos", "honey", "oil"]):
        return "Other"
    if any(k in n for k in ["drink", "juice", "milk", "water", "soda", "cola", "tea", "coffee", "syrup", "sharbat", "nectar"]):
        return "Other"
    return "Other"

def get_unit(name):
    n = name.lower()
    if any(k in n for k in ["can", "250ml can", "500ml", "300ml", "200ml", "250ml", "1litre", "1.5litre", "1.5ltr", "1000ml", "1500ml", "2250ml", "2.25litre", "6 ltr", "500ml", "180ml", "235ml", "220ml", "800ml", "240ml"]):
        return "Bottle"
    if any(k in n for k in ["roll", "pack", "box", "bag", "pouch", "sachet", "cup"]):
        return "Box"
    if any(k in n for k in ["100g", "126g", "160g", "70g", "45g", "40g", "30g", "20g", "50g", "135g", "65g", "165g", "110g", "38g", "25g", "27.5g", "62.5g", "7.5g", "150g", "300g", "500g", "560g", "375g", "100ml", "250ml", "480g", "80g"]):
        return "Box"
    return "Box"

def get_pack_size(name):
    # Extract gram/ml from name if present
    m = re.search(r'(\d+)\s*(?:g|gm|gram|grams|ml|ltr|kg)\b', name.lower())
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
subcats = {}
for item in verify:
    sc = item.get("sub_category", "")
    if sc not in subcats:
        subcats[sc] = 0
    subcats[sc] += 1
print(f"\nAll sub-categories in medicines.json:")
for k in sorted(subcats.keys()):
    if k.startswith("Foods & Beverages"):
        print(f"  {repr(k)}: {subcats[k]}")

# Show sample products from each Foods & Beverages sub-category
print(f"\n--- Sample products per sub-category ---")
fb_subs = [k for k in sorted(subcats.keys()) if k.startswith("Foods & Beverages")]
for sub in fb_subs:
    print(f"\n  [{sub}]")
    samples = [p for p in new_medicines if p["sub_category"] == sub][:4]
    for s in samples:
        print(f"    {s['name']} | {s['manufacturer']}")
