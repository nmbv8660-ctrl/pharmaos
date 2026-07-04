#!/usr/bin/env python3
"""
Parse the raw product file and extract all products, then categorize them into:
- Medical Equipment
- Supports & Braces
- Hospital Supplies

Each product entry in the raw file follows this pattern:
  [5% Off]              (optional)
  [no image]            (optional)
  <Product Name>        (name line 1)
  <Product Name>        (name line 2 - duplicate)
  <Category text>       (e.g., Device, Syringe, Bandage, Others, Pcs, Tablet)
  <empty>
  Pack Size: <size>
  <empty>
  Rs. <sale> Rs. <mrp>  (or just Rs. <price>)
"""
import json
import os
import re

RAW_FILE = "/home/z/my-project/upload/Pasted Content_1783047663377.txt"
MEDICINES_PATH = "/home/z/my-project/src/lib/pharma/medicines.json"

# Read raw file
with open(RAW_FILE, "r", encoding="utf-8") as f:
    lines = [l.rstrip("\n") for l in f.readlines()]

print(f"Total lines in raw file: {len(lines)}")

# Find all "Pack Size:" line indices — each marks a product
pack_size_indices = []
for i, line in enumerate(lines):
    if line.strip().startswith("Pack Size:"):
        pack_size_indices.append(i)

print(f"Found {len(pack_size_indices)} 'Pack Size:' markers")

products = []
for ps_idx in pack_size_indices:
    pack_size = lines[ps_idx].strip().replace("Pack Size:", "").strip()

    # Find the price line (search forward, skip empty lines)
    sale_price = 0
    mrp = 0
    for j in range(ps_idx + 1, min(ps_idx + 6, len(lines))):
        pline = lines[j].strip()
        if pline.startswith("Rs"):
            # Parse prices: "Rs.1,330 Rs.1,400" or "Rs. 1,330 Rs. 1,400" or "Rs. 90"
            # Remove "Rs." and "Rs" prefixes, split by spaces
            cleaned = pline.replace("Rs.", " ").replace("Rs", " ")
            # Find all number-like tokens (with commas)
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

    # Find category text (first non-empty line before Pack Size, going backwards)
    cat_text = "Others"
    name = ""
    # Walk backwards from ps_idx-1 (skip empty lines) to find category, then name
    j = ps_idx - 1
    while j >= 0 and lines[j].strip() == "":
        j -= 1
    if j >= 0:
        cat_text = lines[j].strip()
        j -= 1
        # Now find the product name — it's often duplicated, take the first occurrence
        # Skip empty lines
        while j >= 0 and lines[j].strip() == "":
            j -= 1
        # This should be the name (duplicate line 2)
        if j >= 0:
            name_line2 = lines[j].strip()
            j -= 1
            # Skip "no image" and "5% Off" markers, and empty lines
            while j >= 0 and lines[j].strip() in ("", "no image", "5% Off"):
                j -= 1
            if j >= 0:
                name_line1 = lines[j].strip()
                # Use name_line1 (or name_line2 if they're the same, just use either)
                name = name_line1 if name_line1 else name_line2
            else:
                name = name_line2
        # If name wasn't found above, cat_text might actually be the name
        if not name:
            name = cat_text
            cat_text = "Others"

    # Clean up name
    name = name.strip()
    if not name:
        continue

    # Skip header/meta lines
    if name in ("Sort by", "Default Order", "5% Off", "no image", "Medical Equipment",
                "Supports & Braces", "Hospital Supplies"):
        continue

    products.append({
        "name": name,
        "cat_text": cat_text,
        "pack_size": pack_size,
        "sale_price": sale_price,
        "mrp": mrp,
    })

print(f"Extracted {len(products)} raw products")

# Deduplicate by name (keep first occurrence)
seen = set()
unique_products = []
for p in products:
    key = p["name"].lower().strip()
    if key in seen:
        continue
    seen.add(key)
    unique_products.append(p)

print(f"After deduplication: {len(unique_products)} unique products")

# ============================================================
# CATEGORIZATION
# ============================================================
SUPPORTS_KEYWORDS = [
    "flamingo", "knee cap", "knee support", "knee brace", "knee stabilizer",
    "knee cushion", "patella", "ankle binder", "anklet", "ankle support",
    "wrist brace", "wrist support", "wrist wrap", "wrist splint", "wrist & forearm",
    "elbow support", "tennis elbow", "shoulder support", "arm sling", "arm pouch",
    "cervical collar", "soft collar", "lumbo sacral", "lumber sacro", "lumbar sacro",
    "abdominal belt", "maternity belt", "hernia belt", "rib belt", "chest belt",
    "clavicle brace", "thumb spica", "palm brace", "calf support", "thigh support",
    "coccyx cushion", "memory foam pillow", "varicose vein stocking", "diabetic sock",
    "toe protector", "toe cap", "toe tube", "bunion", "hammer toe",
    "heel cup", "heel pad", "heel sock", "insole", "metatarsal pad",
    "gel exercise ball", "frog splint", "spoon splint", "r.o.m", "rom knee",
    "hinged knee", "light knee", "waist trimmer", "slim belt", "back care",
    "ortho back", "orthopaedic heat belt", "orthopedic heat belt",
    "kt tape", "crepe bandage", "flamicrepe", "crape bandage", "cotton crepe",
    "classic crepe", "hot and cold pack", "hot & cold pack", "pain bracelet",
    "elastic knee", "elastic elbow", "elastic wrist", "carpal tunnel",
    "lumbo sacral support", "spinal belt", "perfect two steps", "perfect medium",
    "perfect large", "om7-", "om3-", "om4-", "om5-", "om9-", "om14-", "om15-",
    "vcare", "smart steps heel", "molty ortho", "nutriful", "belladerma",
    "belladona plaster", "zinc oxide", "paragon zinc", "nitto surgical",
    "bactigras", "surgical tape", "adhesive plaster", "corncap", "duoderm",
    "smart alcohol swab", "gel heel", "gel metatarsal", "gel patella", "gel knee",
    "pediatric arm sling", "arm sling strap", "abdominal toning",
    "soft collar", "tennis elbow support", "elastic wrist splint",
    "ankle support 1", "elastic knee support", "wrist wrap 1",
    "varicose vein", "diabetic socks", "smart steps",
    "beurer abdominal", "hot & cold pack therapeutic", "hot and cold pack 44003",
    "smart flamingo smart alcohol",
]

HOSPITAL_KEYWORDS = [
    "wheelchair", "commode chair", "shower chair", "wheel walker", "tripod stick",
    "tripod aluminium", "crutch", "fowler bed", "icu bed", "examination couch",
    "physiotherapy table", "drip stand", "air boot", "first aid box",
    "normal saline", "gauze", "stomach tube", "examination gloves",
    "scalp vein", "syringe", "cannula", "catheter", "foley", "urine bag",
    "uriflo", "infusion set", "infusion", "plabottle", "ringolact", "pladex",
    "hartmann", "oxygen mask", "face mask", "nebulizer mask", "medical drape",
    "nursing scissor", "water for injection", "latex gloves", "sterile gloves",
    "vinyl gloves", "powdered gloves", "powder free gloves", "lancet", "urine dip",
    "dangri", "face sheet", "tincture benzoin", "abm", "life care", "shifa syringe",
    "shifa 10cc", "yms ", "yms scalp", "yms vinyl", "yms sterile", "yms insulin",
    "yms disposable", "yms pro health", "yms benehal", "yms uriflo",
    "dawaai wheelchair", "dawaai commode", "dawaai shower", "dawaai wheel",
    "dawaai tripod", "dawaai crutch", "dawaai fowler", "dawaai icu",
    "dawaai examination", "dawaai physiotherapy", "dawaai drip", "dawaai hydraulic",
    "dawaai electric wheelchair", "dawaai three fowler", "dawaai single fowler",
    "dawaai fowler mattress", "stature", "surgical gloves", "neonate nebulizer",
    "pediatric nebulizer", "protox urine", "silicon foley", "nipro cannula",
    "nipro syringe", "bd syringe", "bd-syringe", "60cc disposable syringe",
    "wellmed", "surfit", "mediset infusion", "omnican", "surgical gauze",
    "latex examination gloves", "nipro 5 ml", "nipro 10cc", "reco 1 inch",
    "tincture benzoinco", "syringe 60cc", "gloves:surgical",
    "liquid", "cotton crepe bandage",
]

def categorize(name):
    n = name.lower()
    # Check Supports & Braces first (more specific keywords)
    for kw in SUPPORTS_KEYWORDS:
        if kw in n:
            return "Supports & Braces"
    # Check Hospital Supplies
    for kw in HOSPITAL_KEYWORDS:
        if kw in n:
            return "Hospital Supplies"
    # Default: Medical Equipment
    return "Medical Equipment"

# Assign categories
for p in unique_products:
    p["group"] = categorize(p["name"])

# Count by group
group_counts = {}
for p in unique_products:
    group_counts[p["group"]] = group_counts.get(p["group"], 0) + 1
print(f"\nCategory distribution:")
for g, c in sorted(group_counts.items()):
    print(f"  {g}: {c}")

# ============================================================
# Extract manufacturer from product name
# ============================================================
def extract_manufacturer(name):
    n = name.strip()
    # Known brand prefixes
    brands = [
        "Smart Flamingo", "Smart Steps", "Perfect", "VCare", "Omron", "Rossmax",
        "Beurer", "B.Braun", "BD", "BD-Syringe", "Nipro", "YMS", "Dawaai",
        "ABM", "Life Care", "Shifa", "Plabottle", "Atom Medical", "Accu-chek",
        "Accu-Chek", "FreeStyle", "Reco", "Wellmed", "Surfit", "Omnican",
        "Mediset", "Nitto", "Paragon", "Bactigras", "Belladerma", "Belladona",
        "Corncap", "Duoderm", "Molty", "Kt Tape", "KT Tape", "Protox",
        "Nutriful", "Strature", "Revolizer", "Pain", "Hammer Toe",
        "Bunion Toe", "Soft Toe", "Gel Heel", "Gel Insole", "Comfort Heed",
        "Elastic Knee", "Elastic Elbow", "Arm Sling Nylon", "Hot & Cold",
        "Lumbo Sacral Support", "Lumbo Sacral", "Wrist & Forearm",
        "Classic Crepe", "Cotton Crepe", "Crape Bandages", "60cc Disposable",
        "Lancet", "Urine Dip", "Air boot", "First Aid", "Normal Saline",
        "Water for Injection", "Oxygen Mask", "Tincture", "Nursing Scissor",
        "Green 125", "YMS Benehal", "YMS Pro Health", "YMS Uriflo",
        "YMS Vinly", "YMS Sterile", "YMS Insulin", "YMS Disposable",
        "YMS Scalp", "Silicon Foley", "Foleys Catheter", "Foley",
        "Neonate Nebulizer", "Pediatric Nebulizer", "Ultra fine Care",
        "GLOVES:SURGICAL", "HARTMANNS", "SYRINGE", "SURGICAL GAUZE",
    ]
    for b in brands:
        if n.lower().startswith(b.lower()):
            return b
    # Try to get first 1-2 words as manufacturer
    words = n.split()
    if len(words) >= 2:
        return words[0] + " " + words[1]
    return words[0] if words else "Generic"

for p in unique_products:
    p["manufacturer"] = extract_manufacturer(p["name"])

# ============================================================
# Determine dosage_form and unit
# ============================================================
def get_dosage_form(name, cat_text, group):
    n = name.lower()
    ct = cat_text.lower()
    if "syringe" in n or ct == "syringe":
        return "Other"
    if "cannula" in n:
        return "Other"
    if "needle" in n:
        return "Other"
    if "catheter" in n:
        return "Other"
    if "injection" in n or ct == "injection":
        return "Injection"
    if "infusion" in n or "infusion iv" in ct:
        return "Injection"
    if "solution" in ct or "solution" in n:
        return "Other"
    if "liquid" in ct:
        return "Other"
    if "bandage" in ct or "bandage" in n or "crepe" in n:
        return "Other"
    if "tablet" in ct:
        return "Tablet"
    if "drop" in ct:
        return "Drop"
    if "device" in ct:
        return "Other"
    if "thermometer" in n:
        return "Other"
    if "catheter" in n or "foley" in n:
        return "Other"
    return "Other"

def get_unit(name, pack_size):
    n = name.lower()
    ps = pack_size.lower()
    if "pair" in ps or "pair" in n:
        return "Box"
    if "100" in ps or "100's" in ps:
        return "Box"
    if "'s" in ps or "pcs" in ps:
        return "Box"
    if "ml" in ps:
        return "Bottle"
    return "Box"

def get_pack_size_num(pack_size):
    # Extract first number from pack size
    m = re.search(r'(\d+)', pack_size)
    if m:
        return int(m.group(1))
    return 1

for p in unique_products:
    p["dosage_form"] = get_dosage_form(p["name"], p["cat_text"], p["group"])
    p["unit"] = get_unit(p["name"], p["pack_size"])
    p["pack_size_num"] = get_pack_size_num(p["pack_size"])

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
new_products = []
for p in unique_products:
    med = {
        "id": f"med-{next_id}",
        "name": p["name"],
        "generic_name": "",
        "brand": "",
        "category": "Other",
        "sub_category": p["group"],
        "manufacturer": p["manufacturer"],
        "dosage_form": p["dosage_form"],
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
    new_products.append(med)
    next_id += 1

print(f"New products to add: {len(new_products)}")

# Append
all_products = existing + new_products
with open(MEDICINES_PATH, "w", encoding="utf-8") as f:
    json.dump(all_products, f, ensure_ascii=False, separators=(",", ": "))

print(f"Total products after append: {len(all_products)}")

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

# Show sample products from each new group
print("\n--- Sample Medical Equipment products ---")
me = [p for p in new_products if p["sub_category"] == "Medical Equipment"][:5]
for p in me:
    print(f"  {p['name']} | {p['manufacturer']} | Rs.{p['sale_price']}")

print("\n--- Sample Supports & Braces products ---")
sb = [p for p in new_products if p["sub_category"] == "Supports & Braces"][:5]
for p in sb:
    print(f"  {p['name']} | {p['manufacturer']} | Rs.{p['sale_price']}")

print("\n--- Sample Hospital Supplies products ---")
hs = [p for p in new_products if p["sub_category"] == "Hospital Supplies"][:5]
for p in hs:
    print(f"  {p['name']} | {p['manufacturer']} | Rs.{p['sale_price']}")
