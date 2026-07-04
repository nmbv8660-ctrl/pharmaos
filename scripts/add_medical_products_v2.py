#!/usr/bin/env python3
"""
Parse three raw product files and extract all products, assigning the correct group:
- Medical Equipment file  -> group = "Medical Equipment"
- Supports & Braces file  -> group = "Supports & Braces"
- Hospital Supplies file  -> group = "Hospital Supplies"

Product entry format:
  [5% Off]
  [no image]
  <Product Name>         (may be duplicated)
  <Category text>        (Bandage/Others/Pcs/Device/Syringe/etc.)
  <empty>
  Pack Size: <size>
  <empty>
  Rs. <sale> [Rs. <mrp>]
"""
import json
import os
import re

MEDICINES_PATH = "/home/z/my-project/src/lib/pharma/medicines.json"

SOURCES = [
    ("/home/z/my-project/upload/Pasted Content_1783047663377.txt", "Medical Equipment"),
    ("/home/z/my-project/scripts/raw_supports_braces.txt", "Supports & Braces"),
    ("/home/z/my-project/scripts/raw_hospital_supplies.txt", "Hospital Supplies"),
]

MARKERS = {"5% off", "no image", "sort by", "default order", ""}

def parse_file(filepath, group):
    with open(filepath, "r", encoding="utf-8") as f:
        lines = [l.rstrip("\n") for l in f.readlines()]

    products = []
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if line.startswith("Pack Size:"):
            pack_size = line.replace("Pack Size:", "").strip()

            # Find price (search forward up to 5 lines)
            sale_price = 0.0
            mrp = 0.0
            for j in range(i + 1, min(i + 6, len(lines))):
                pline = lines[j].strip()
                if pline.lower().startswith("rs"):
                    cleaned = re.sub(r'[Rr][Ss]\.?', ' ', pline)
                    tokens = re.findall(r'[\d,]+(?:\.\d+)?', cleaned)
                    nums = []
                    for t in tokens:
                        try:
                            nums.append(float(t.replace(",", "")))
                        except ValueError:
                            pass
                    if len(nums) >= 2:
                        sale_price = nums[0]
                        mrp = nums[1]
                    elif len(nums) == 1:
                        sale_price = nums[0]
                        mrp = nums[0]
                    break

            # Find category and name (go backwards from i-1)
            cat_text = "Others"
            name = ""
            k = i - 1
            # Skip empty lines
            while k >= 0 and lines[k].strip() == "":
                k -= 1
            # This is the category text
            if k >= 0:
                cat_text = lines[k].strip()
                k -= 1
            # Skip empty lines
            while k >= 0 and lines[k].strip() == "":
                k -= 1
            # Skip markers (no image, 5% Off)
            while k >= 0 and lines[k].strip().lower() in {"no image", "5% off"}:
                k -= 1
            # This should be the name (could be duplicate line 2)
            if k >= 0:
                potential_name = lines[k].strip()
                if potential_name and potential_name.lower() not in {"no image", "5% off"}:
                    name = potential_name
                    k -= 1
                    # Check if there's a duplicate name above (skip empty/markers)
                    temp_k = k
                    while temp_k >= 0 and lines[temp_k].strip() == "":
                        temp_k -= 1
                    while temp_k >= 0 and lines[temp_k].strip().lower() in {"no image", "5% off"}:
                        temp_k -= 1
                    # If the line above is the same name, it's the duplicate — already have it

            if name and name.lower() not in {"sort by", "default order", "medical equipment",
                                               "supports & braces", "hospital supplies", "5% off",
                                               "no image"}:
                # Skip if name looks like a price
                if not name.lower().startswith("rs"):
                    products.append({
                        "name": name,
                        "cat_text": cat_text,
                        "pack_size": pack_size,
                        "sale_price": sale_price,
                        "mrp": mrp,
                        "group": group,
                    })
        i += 1

    return products

all_products = []
for filepath, group in SOURCES:
    prods = parse_file(filepath, group)
    print(f"{group}: extracted {len(prods)} raw products from {os.path.basename(filepath)}")
    all_products.extend(prods)

print(f"\nTotal raw products: {len(all_products)}")

# Deduplicate by (name lowercase, group)
seen = set()
unique_products = []
for p in all_products:
    key = (p["name"].lower().strip(), p["group"])
    if key in seen:
        continue
    seen.add(key)
    unique_products.append(p)

print(f"After deduplication: {len(unique_products)} unique products")

# Count by group
group_counts = {}
for p in unique_products:
    group_counts[p["group"]] = group_counts.get(p["group"], 0) + 1
print(f"\nGroup distribution:")
for g, c in sorted(group_counts.items()):
    print(f"  {g}: {c}")

# ============================================================
# Extract manufacturer from product name
# ============================================================
BRAND_PREFIXES = [
    "Smart Flamingo", "Smart Steps", "Smart Alcohol", "Perfect Two Steps",
    "Perfect Medium -", "Perfect Large -", "Perfect Medium", "Perfect Large",
    "Perfect", "VCare", "Omron", "Rossmax", "Beurer", "B.Braun", "BD Syringe",
    "BD-Syringe", "BD", "Nipro", "YMS", "Dawaai", "ABM", "Life Care",
    "Shifa", "Plabottle", "Atom Medical", "Accu-chek", "Accu-Chek",
    "FreeStyle", "Reco", "Wellmed", "Surfit", "Omnican", "Mediset",
    "Nitto", "Paragon", "Bactigras", "Belladerma", "Belladona", "Corncap",
    "Duoderm", "Molty", "Kt Tape", "KT Tape", "Protox", "Nutriful",
    "Strature", "Revolizer", "Saniplast", "Hammer Toe Pad", "Bunion Toe Protector",
    "Soft Toe Protector", "Soft Toe Cap", "Soft Toe Tube", "Gel Heel Socks",
    "Gel Insole", "Comfort Heed", "Elastic Knee Support", "Elastic Elbow Support",
    "Arm Sling Nylon", "Hot & Cold Pack", "Hot and Cold Pack",
    "Lumbo Sacral Support", "Wrist & Forearm Splint", "Classic Crepe",
    "Cotton Crepe", "Crape Bandages", "60cc Disposable Syringe", "Lancet",
    "Urine Dip", "Air boot", "First Aid Box", "Normal Saline",
    "Water for Injection", "Oxygen Mask", "Tincture", "Nursing Scissor",
    "Green 125 cm", "Silicon Foley", "Foleys Catheter", "Neonate Nebulizer",
    "Pediatric Nebulizer", "Ultra fine Care", "GLOVES:SURGICAL", "HARTMANNS",
    "SYRINGE 60CC", "SURGICAL GAUZE", "GAUZE WHITE", "Safety Medium",
    "0.9% NORMAL SALINE", "Pain Bracelet", "Distill Water",
]

def extract_manufacturer(name):
    n = name.strip()
    nl = n.lower()
    for brand in BRAND_PREFIXES:
        if nl.startswith(brand.lower()):
            return brand
    # Try first 1-2 words
    words = n.split()
    if len(words) >= 2:
        return words[0] + " " + words[1]
    return words[0] if words else "Generic"

for p in unique_products:
    p["manufacturer"] = extract_manufacturer(p["name"])

# ============================================================
# Determine unit and pack_size_num
# ============================================================
def get_unit(pack_size, name):
    ps = pack_size.lower()
    n = name.lower()
    if "pair" in ps or "pair" in n:
        return "Box"
    if "ml" in ps:
        return "Bottle"
    if "box" in ps:
        return "Box"
    return "Box"

def get_pack_size_num(pack_size):
    m = re.search(r'(\d+)', pack_size)
    if m:
        return int(m.group(1))
    return 1

for p in unique_products:
    p["unit"] = get_unit(p["pack_size"], p["name"])
    p["pack_size_num"] = get_pack_size_num(p["pack_size"])

# ============================================================
# Build Medicine objects and append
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
        "sub_category": p["group"],
        "manufacturer": p["manufacturer"],
        "dosage_form": "Other",
        "strength": "",
        "pack_size": p["pack_size_num"],
        "unit": p["unit"],
        "purchase_price": 0,
        "sale_price": p["sale_price"],
        "mrp": p["mrp"] if p["mrp"] > 0 else p["sale_price"],
        "tax_percentage": 0,
        "reorder_level": 5,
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

all_data = existing + new_medicines
with open(MEDICINES_PATH, "w", encoding="utf-8") as f:
    json.dump(all_data, f, ensure_ascii=False, separators=(",", ": "))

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
for k in sorted(subcats.keys()):
    print(f"  {repr(k)}: {subcats[k]}")

# Show samples
for group in ["Medical Equipment", "Supports & Braces", "Hospital Supplies"]:
    print(f"\n--- Sample {group} products ---")
    samples = [p for p in new_medicines if p["sub_category"] == group][:8]
    for p in samples:
        print(f"  {p['name']} | {p['manufacturer']} | Rs.{p['sale_price']:.0f}")
