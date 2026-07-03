#!/usr/bin/env python3
"""
Add three new product categories to medicines.json:
1. Organic - Organic foods, oils, natural products, supplements
2. Homeopathic - Homeopathic remedies, dilutions, mother tinctures
3. Organic Health - Organic health drinks, superfoods, wellness products

Each product has only Name, Category (sub_category), Manufacturer filled.
Price/Stock/Expiry are blank (store fills via AI).
"""
import json
import os

MEDICINES_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "src", "lib", "pharma", "medicines.json"
)

# Load existing
with open(MEDICINES_PATH, "r", encoding="utf-8") as f:
    existing = json.load(f)

print(f"Existing products: {len(existing)}")

# Find max existing numeric id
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
print(f"Max existing med id: med-{max_id}")

def make_product(idx, name, sub_category, manufacturer, dosage_form="Tablet", unit="Box", pack_size=1):
    """Create a product with only Name/Category/Manufacturer filled."""
    return {
        "id": f"med-{idx}",
        "name": name,
        "generic_name": "",
        "brand": "",
        "category": "Other",
        "sub_category": sub_category,
        "manufacturer": manufacturer,
        "dosage_form": dosage_form,
        "strength": "",
        "pack_size": pack_size,
        "unit": unit,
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

# ============================================================
# 1. ORGANIC PRODUCTS
# ============================================================
organic_products = [
    # Organic Oils & Ghee
    ("Organic Pure Cow Ghee", "Organic India", "Bottle"),
    ("Organic Cold Pressed Coconut Oil", "24 Mantra Organic", "Bottle"),
    ("Organic Cold Pressed Mustard Oil", "Pure & Sure", "Bottle"),
    ("Organic Cold Pressed Sesame Oil", "Down to Earth", "Bottle"),
    ("Organic Extra Virgin Olive Oil", "24 Mantra Organic", "Bottle"),
    ("Organic Groundnut Oil", "Natureland Organics", "Bottle"),
    ("Organic Sunflower Oil", "Pure & Sure", "Bottle"),
    ("Organic Flaxseed Oil", "Nutriorg", "Bottle"),
    ("Organic Black Seed Oil (Kalonji)", "Organic Tattva", "Bottle"),
    ("Organic Castor Oil", "Down to Earth", "Bottle"),
    ("Organic Almond Oil", "24 Mantra Organic", "Bottle"),
    ("Organic Mustard Oil Cold Pressed", "Praakritik", "Bottle"),
    ("Organic Rice Bran Oil", "Natureland Organics", "Bottle"),
    ("Organic Desi Cow Ghee A2", "Two Brothers Organic Farm", "Bottle"),
    ("Organic Buffalo Ghee", "Pro Nature", "Bottle"),
    # Organic Honey & Sweeteners
    ("Organic Raw Honey", "Organic India", "Bottle"),
    ("Organic Forest Honey", "24 Mantra Organic", "Bottle"),
    ("Organic Multiflora Honey", "Pure & Sure", "Bottle"),
    ("Organic Wild Honey", "Down to Earth", "Bottle"),
    ("Organic Acacia Honey", "Organic Tattva", "Bottle"),
    ("Organic Jaggery Powder", "24 Mantra Organic", "Box"),
    ("Organic Jaggery Block", "Natureland Organics", "Box"),
    ("Organic Palm Jaggery", "Praakritik", "Box"),
    ("Organic Stevia Powder", "Nutriorg", "Box"),
    ("Organic Stevia Drops", "Organic India", "Bottle"),
    ("Organic Coconut Sugar", "Down to Earth", "Box"),
    ("Organic Brown Sugar", "Pure & Sure", "Box"),
    ("Organic Date Syrup", "Organic Tattva", "Bottle"),
    ("Organic Maple Syrup", "Pro Nature", "Bottle"),
    # Organic Superfoods & Powders
    ("Organic Moringa Leaf Powder", "Organic India", "Box"),
    ("Organic Spirulina Powder", "Nutriorg", "Box"),
    ("Organic Wheatgrass Powder", "Organic Tattva", "Box"),
    ("Organic Turmeric Powder", "24 Mantra Organic", "Box"),
    ("Organic Ginger Powder", "Down to Earth", "Box"),
    ("Organic Ashwagandha Powder", "Organic India", "Box"),
    ("Organic Triphala Powder", "Pure & Sure", "Box"),
    ("Organic Amla Powder", "Natureland Organics", "Box"),
    ("Organic Chlorella Powder", "Nutriorg", "Box"),
    ("Organic Cacao Powder", "Organic Tattva", "Box"),
    ("Organic Matcha Green Tea Powder", "Down to Earth", "Box"),
    ("Organic Beetroot Powder", "Praakritik", "Box"),
    ("Organic Moringa Capsules", "Organic India", "Box"),
    ("Organic Spirulina Capsules", "Nutriorg", "Box"),
    ("Organic Ashwagandha Capsules", "Organic India", "Box"),
    ("Organic Tulsi Capsules", "Organic India", "Box"),
    ("Organic Wheatgrass Tablets", "24 Mantra Organic", "Box"),
    # Organic Juices & Drinks
    ("Organic Aloe Vera Juice", "Nutriorg", "Bottle"),
    ("Organic Amla Juice", "Patanjali", "Bottle"),
    ("Organic Wheatgrass Juice", "Organic Tattva", "Bottle"),
    ("Organic Noni Juice", "Nutriorg", "Bottle"),
    ("Organic Karela Jamun Juice", "Organic India", "Bottle"),
    ("Organic Triphala Juice", "Baidyanath", "Bottle"),
    ("Organic Apple Cider Vinegar", "Organic Tattva", "Bottle"),
    ("Organic Apple Cider Vinegar with Mother", "Nutriorg", "Bottle"),
    ("Organic Coconut Water", "24 Mantra Organic", "Bottle"),
    # Organic Grains, Seeds & Nuts
    ("Organic Quinoa", "24 Mantra Organic", "Box"),
    ("Organic Chia Seeds", "Organic Tattva", "Box"),
    ("Organic Flax Seeds", "Down to Earth", "Box"),
    ("Organic Sunflower Seeds", "Pure & Sure", "Box"),
    ("Organic Pumpkin Seeds", "Natureland Organics", "Box"),
    ("Organic Almonds", "24 Mantra Organic", "Box"),
    ("Organic Walnuts", "Organic Tattva", "Box"),
    ("Organic Cashews", "Down to Earth", "Box"),
    ("Organic Raisins", "Pure & Sure", "Box"),
    ("Organic Dates", "Natureland Organics", "Box"),
    ("Organic Brown Rice", "24 Mantra Organic", "Box"),
    ("Organic Red Rice", "Praakritik", "Box"),
    ("Organic Black Rice", "Two Brothers Organic Farm", "Box"),
    ("Organic Basmati Rice", "Pro Nature", "Box"),
    ("Organic Ragi Flour", "24 Mantra Organic", "Box"),
    ("Organic Jowar Flour", "Down to Earth", "Box"),
    ("Organic Bajra Flour", "Pure & Sure", "Box"),
    ("Organic Multigrain Flour", "Natureland Organics", "Box"),
    ("Organic Oats", "24 Mantra Organic", "Box"),
    ("Organic Ragi Flakes", "Praakritik", "Box"),
    ("Organic Jaggery Cereals", "Organic Tattva", "Box"),
    # Organic Spices
    ("Organic Black Pepper", "24 Mantra Organic", "Box"),
    ("Organic Cinnamon", "Down to Earth", "Box"),
    ("Organic Cumin Seeds", "Pure & Sure", "Box"),
    ("Organic Coriander Powder", "Natureland Organics", "Box"),
    ("Organic Red Chilli Powder", "24 Mantra Organic", "Box"),
    ("Organic Turmeric Root", "Organic Tattva", "Box"),
    ("Organic Cloves", "Down to Earth", "Box"),
    ("Organic Cardamom", "Pure & Sure", "Box"),
    ("Organic Garam Masala", "Natureland Organics", "Box"),
    ("Organic Fenugreek Seeds", "24 Mantra Organic", "Box"),
    # Organic Pulses & Lentils
    ("Organic Toor Dal", "24 Mantra Organic", "Box"),
    ("Organic Moong Dal", "Down to Earth", "Box"),
    ("Organic Chana Dal", "Pure & Sure", "Box"),
    ("Organic Masoor Dal", "Natureland Organics", "Box"),
    ("Organic Urad Dal", "Praakritik", "Box"),
    ("Organic Kabuli Chana", "Pro Nature", "Box"),
    ("Organic Rajma", "24 Mantra Organic", "Box"),
    ("Organic Sprouts Mix", "Organic Tattva", "Box"),
]

# ============================================================
# 2. HOMEOPATHIC PRODUCTS
# ============================================================
homeopathic_products = [
    # Single Remedies (Dilutions) 30C / 200C
    ("Arnica Montana 30C", "SBL"),
    ("Arnica Montana 200C", "SBL"),
    ("Belladonna 30C", "Boiron"),
    ("Belladonna 200C", "Boiron"),
    ("Nux Vomica 30C", "SBL"),
    ("Nux Vomica 200C", "SBL"),
    ("Pulsatilla 30C", "Dr. Reckeweg"),
    ("Pulsatilla 200C", "Dr. Reckeweg"),
    ("Bryonia Alba 30C", "SBL"),
    ("Bryonia Alba 200C", "SBL"),
    ("Rhus Toxicodendron 30C", "Boiron"),
    ("Rhus Toxicodendron 200C", "Boiron"),
    ("Sulphur 30C", "Schwabe"),
    ("Sulphur 200C", "Schwabe"),
    ("Calcarea Carbonica 30C", "SBL"),
    ("Calcarea Carbonica 200C", "SBL"),
    ("Lycopodium 30C", "Dr. Reckeweg"),
    ("Lycopodium 200C", "Dr. Reckeweg"),
    ("Sepia 30C", "Boiron"),
    ("Sepia 200C", "Boiron"),
    ("Silicea 30C", "SBL"),
    ("Silicea 200C", "SBL"),
    ("Natrum Mur 30C", "Schwabe"),
    ("Natrum Mur 200C", "Schwabe"),
    ("Phosphorus 30C", "SBL"),
    ("Phosphorus 200C", "SBL"),
    ("Arsenicum Album 30C", "Boiron"),
    ("Arsenicum Album 200C", "Boiron"),
    ("Gelsemium 30C", "Dr. Reckeweg"),
    ("Gelsemium 200C", "Dr. Reckeweg"),
    ("Ignatia 30C", "SBL"),
    ("Ignatia 200C", "SBL"),
    ("Staphysagria 30C", "Boiron"),
    ("Staphysagria 200C", "Boiron"),
    ("Thuja Occidentalis 30C", "Schwabe"),
    ("Thuja Occidentalis 200C", "Schwabe"),
    ("Causticum 30C", "SBL"),
    ("Causticum 200C", "SBL"),
    ("Conium 30C", "Dr. Reckeweg"),
    ("Conium 200C", "Dr. Reckeweg"),
    ("Drosera 30C", "Boiron"),
    ("Drosera 200C", "Boiron"),
    ("Eupatorium Perfoliatum 30C", "SBL"),
    ("Eupatorium Perfoliatum 200C", "SBL"),
    ("Ferrum Phos 30C", "Schwabe"),
    ("Ferrum Phos 200C", "Schwabe"),
    ("Kali Bich 30C", "SBL"),
    ("Kali Bich 200C", "SBL"),
    ("Kali Carb 30C", "Dr. Reckeweg"),
    ("Kali Carb 200C", "Dr. Reckeweg"),
    ("Kali Phos 30C", "Boiron"),
    ("Kali Phos 200C", "Boiron"),
    ("Mag Phos 30C", "SBL"),
    ("Mag Phos 200C", "SBL"),
    ("Merc Sol 30C", "Schwabe"),
    ("Merc Sol 200C", "Schwabe"),
    ("Natrum Phos 30C", "SBL"),
    ("Natrum Phos 200C", "SBL"),
    ("Natrum Sulph 30C", "Dr. Reckeweg"),
    ("Natrum Sulph 200C", "Dr. Reckeweg"),
    ("Phytolacca 30C", "Boiron"),
    ("Phytolacca 200C", "Boiron"),
    ("Spongia 30C", "SBL"),
    ("Spongia 200C", "SBL"),
    ("Apis Mellifica 30C", "Schwabe"),
    ("Apis Mellifica 200C", "Schwabe"),
    ("Cantharis 30C", "SBL"),
    ("Cantharis 200C", "SBL"),
    ("Chamomilla 30C", "Dr. Reckeweg"),
    ("Chamomilla 200C", "Dr. Reckeweg"),
    ("Cina 30C", "Boiron"),
    ("Cina 200C", "Boiron"),
    ("Colocynthis 30C", "SBL"),
    ("Colocynthis 200C", "SBL"),
    ("Cuprum Met 30C", "Schwabe"),
    ("Cuprum Met 200C", "Schwabe"),
    ("Hypericum 30C", "SBL"),
    ("Hypericum 200C", "SBL"),
    ("Ledum Pal 30C", "Dr. Reckeweg"),
    ("Ledum Pal 200C", "Dr. Reckeweg"),
    ("Ipecac 30C", "Boiron"),
    ("Ipecac 200C", "Boiron"),
    ("Antim Crudum 30C", "SBL"),
    ("Antim Crudum 200C", "SBL"),
    ("Antim Tart 30C", "Schwabe"),
    ("Antim Tart 200C", "Schwabe"),
    ("Aconite Napellus 30C", "SBL"),
    ("Aconite Napellus 200C", "SBL"),
    ("Allium Cepa 30C", "Dr. Reckeweg"),
    ("Allium Cepa 200C", "Dr. Reckeweg"),
    ("Argentum Nitricum 30C", "Boiron"),
    ("Argentum Nitricum 200C", "Boiron"),
    ("Baptisia 30C", "SBL"),
    ("Baptisia 200C", "SBL"),
    ("Baryta Carb 30C", "Schwabe"),
    ("Baryta Carb 200C", "Schwabe"),
    ("Berberis Vulgaris 30C", "SBL"),
    ("Berberis Vulgaris 200C", "SBL"),
    ("Borax 30C", "Dr. Reckeweg"),
    ("Borax 200C", "Dr. Reckeweg"),
    ("Calcarea Fluor 30C", "Boiron"),
    ("Calcarea Fluor 200C", "Boiron"),
    ("Calcarea Phos 30C", "SBL"),
    ("Calcarea Phos 200C", "SBL"),
    ("Calcarea Sulph 30C", "Schwabe"),
    ("Calcarea Sulph 200C", "Schwabe"),
    ("Carbo Veg 30C", "SBL"),
    ("Carbo Veg 200C", "SBL"),
    ("Cina Maritima 30C", "Dr. Reckeweg"),
    ("Colchicum 30C", "Boiron"),
    ("Colchicum 200C", "Boiron"),
    ("Crocus Sativa 30C", "SBL"),
    ("Cuprum Arsenicosum 30C", "Schwabe"),
    ("Digitalis 30C", "SBL"),
    ("Dulcamara 30C", "Dr. Reckeweg"),
    ("Euphrasia 30C", "Boiron"),
    ("Euphrasia 200C", "Boiron"),
    ("Gentiana Lutea 30C", "SBL"),
    ("Glonoinum 30C", "Schwabe"),
    ("Hamamelis 30C", "SBL"),
    ("Hepar Sulph 30C", "Dr. Reckeweg"),
    ("Hepar Sulph 200C", "Dr. Reckeweg"),
    ("Iodium 30C", "Boiron"),
    ("Kali Iodatum 30C", "SBL"),
    ("Kali Nitricum 30C", "Schwabe"),
    ("Kali Sulphuricum 30C", "SBL"),
    ("Kreosotum 30C", "Dr. Reckeweg"),
    ("Lachesis 30C", "Boiron"),
    ("Lachesis 200C", "Boiron"),
    ("Lilium Tig 30C", "SBL"),
    ("Lobelia Inflata 30C", "Schwabe"),
    ("Lycopodium Clavatum 1M", "Dr. Reckeweg"),
    ("Magnesia Carb 30C", "SBL"),
    ("Manganum 30C", "Boiron"),
    ("Mezereum 30C", "SBL"),
    ("Millefolium 30C", "Schwabe"),
    ("Moschus 30C", "SBL"),
    ("Mygale 30C", "Dr. Reckeweg"),
    ("Naja 30C", "Boiron"),
    ("Natrum Ars 30C", "SBL"),
    ("Natrum Carb 30C", "Schwabe"),
    ("Nitric Acid 30C", "SBL"),
    ("Nitric Acid 200C", "SBL"),
    ("Oleander 30C", "Dr. Reckeweg"),
    ("Opium 30C", "Boiron"),
    ("Ovarium 30C", "SBL"),
    ("Petroleum 30C", "Schwabe"),
    ("Phosphoric Acid 30C", "SBL"),
    ("Platina 30C", "Dr. Reckeweg"),
    ("Plumbum Met 30C", "Boiron"),
    ("Podophyllum 30C", "SBL"),
    ("Psorinum 30C", "Schwabe"),
    ("Pyrogenium 30C", "SBL"),
    ("Radium Bromide 30C", "Dr. Reckeweg"),
    ("Ranunculus Bulb 30C", "Boiron"),
    ("Ratanhia 30C", "SBL"),
    ("Rhododendron 30C", "Schwabe"),
    ("Sabadilla 30C", "SBL"),
    ("Sarsaparilla 30C", "Dr. Reckeweg"),
    ("Secale Cornutum 30C", "Boiron"),
    ("Senega 30C", "SBL"),
    ("Sarsaparilla 200C", "Schwabe"),
    ("Spigelia 30C", "SBL"),
    ("Spongia Tosta 30C", "Dr. Reckeweg"),
    ("Stannum Met 30C", "Boiron"),
    ("Sticta 30C", "SBL"),
    ("Stramonium 30C", "Schwabe"),
    ("Sulphuricum Acidum 30C", "SBL"),
    ("Symphytum 30C", "Dr. Reckeweg"),
    ("Syphilinum 30C", "Boiron"),
    ("Tabacum 30C", "SBL"),
    ("Tarentula Hisp 30C", "Schwabe"),
    ("Tellurium 30C", "SBL"),
    ("Terebinthina 30C", "Dr. Reckeweg"),
    ("Tuberculinum 30C", "Boiron"),
    ("Urtica Urens 30C", "SBL"),
    ("Uva Ursi 30C", "Schwabe"),
    ("Valeriana 30C", "SBL"),
    ("Veratrum Alb 30C", "Dr. Reckeweg"),
    ("Veratrum Viride 30C", "Boiron"),
    ("Viburnum Opulus 30C", "SBL"),
    ("Vinca Minor 30C", "Schwabe"),
    ("Violin Odorata 30C", "SBL"),
    ("Xanthoxylum 30C", "Dr. Reckeweg"),
    ("Zincum Met 30C", "Boiron"),
    # Mother Tinctures
    ("Arnica Montana Mother Tincture Q", "SBL"),
    ("Bryonia Alba Mother Tincture Q", "SBL"),
    ("Calendula Mother Tincture Q", "Dr. Reckeweg"),
    ("Chelidonium Mother Tincture Q", "Boiron"),
    ("Crataegus Mother Tincture Q", "SBL"),
    ("Echinacea Mother Tincture Q", "Schwabe"),
    ("Hydrastis Mother Tincture Q", "SBL"),
    ("Passiflora Mother Tincture Q", "Dr. Reckeweg"),
    ("Rauwolfia Mother Tincture Q", "Boiron"),
    ("Syzygium Jambolanum Mother Tincture Q", "SBL"),
    ("Tinospora Cordifolia Mother Tincture Q", "Schwabe"),
    ("Tribulus Terrestris Mother Tincture Q", "SBL"),
    ("Withania Somnifera Mother Tincture Q", "Dr. Reckeweg"),
    ("Gymnema Sylvestre Mother Tincture Q", "SBL"),
    ("Crataegus Oxyacantha Mother Tincture Q", "Boiron"),
    # Biochemic Tissue Salts (Schuessler's)
    ("Bio Combination 1 (Anemia)", "SBL"),
    ("Bio Combination 2 (Asthma)", "SBL"),
    ("Bio Combination 3 (Colic)", "SBL"),
    ("Bio Combination 4 (Constipation)", "SBL"),
    ("Bio Combination 5 (Coryza)", "SBL"),
    ("Bio Combination 6 (Croup)", "SBL"),
    ("Bio Combination 7 (Diabetes)", "SBL"),
    ("Bio Combination 8 (Diarrhea)", "SBL"),
    ("Bio Combination 9 (Dysentery)", "SBL"),
    ("Bio Combination 10 (Enlarged Tonsils)", "SBL"),
    ("Bio Combination 11 (Fever)", "SBL"),
    ("Bio Combination 12 (Headache)", "SBL"),
    ("Bio Combination 13 (Leucorrhoea)", "SBL"),
    ("Bio Combination 14 (Measles)", "SBL"),
    ("Bio Combination 15 (Menstruation)", "SBL"),
    ("Bio Combination 16 (Nervous Exhaustion)", "SBL"),
    ("Bio Combination 17 (Piles)", "SBL"),
    ("Bio Combination 18 (Pyorrhea)", "SBL"),
    ("Bio Combination 19 (Rheumatism)", "SBL"),
    ("Bio Combination 20 (Skin Disease)", "SBL"),
    ("Bio Combination 21 (Teething)", "SBL"),
    ("Bio Combination 22 (Whooping Cough)", "SBL"),
    ("Bio Combination 23 (Toothache)", "SBL"),
    ("Bio Combination 24 (Tonic)", "SBL"),
    ("Bio Combination 25 (Acidity)", "SBL"),
    ("Bio Combination 26 (Easy Delivery)", "SBL"),
    ("Bio Combination 27 (Lack of Nerve Power)", "SBL"),
    ("Bio Combination 28 (General Tonic)", "SBL"),
    # Specialty Homeopathic Medicines
    ("SBL Alfalfa Tonic", "SBL"),
    ("SBL Alfa Malt Tonic", "SBL"),
    ("SBL Avesenum (Sleep Aid)", "SBL"),
    ("SBL BC 1 Tablets", "SBL"),
    ("SBL Brahmi Tablets", "SBL"),
    ("SBL Cineraria Maritima Eye Drops", "SBL"),
    ("SBL Cofist Cough Syrup", "SBL"),
    ("SBL Diaboherb Syrup", "SBL"),
    ("SBL Diboherb Tablets", "SBL"),
    ("SBL Dysmenorrhoea Tablets", "SBL"),
    ("SBL Echina Plus Tablets", "SBL"),
    ("SBL Ferrum Phos Tablets", "SBL"),
    ("SBL Ginseng 1x Tablets", "SBL"),
    ("SBL Gripp Heel Tablets", "SBL"),
    ("SBL Homeopathic Cough Syrup", "SBL"),
    ("SBL Ipecac Syrup", "SBL"),
    ("SBL Liv T Tablets", "SBL"),
    ("SBL Liver Tonic", "SBL"),
    ("SBL Nixocid Tablets (Acidity)", "SBL"),
    ("SBL Obesidat Weight Loss Tablets", "SBL"),
    ("SBL Osteocare Tablets", "SBL"),
    ("SBL Pilen Tablets (Piles)", "SBL"),
    ("SBL Premenstrual Tension Tablets", "SBL"),
    ("SBL Rauwolfia Tablets (BP)", "SBL"),
    ("SBL Renal Calculi Tablets", "SBL"),
    ("SBL Senecio Aureus Tablets", "SBL"),
    ("SBL Septonsil Tablets", "SBL"),
    ("SBL Sibilium Tablets (Asthma)", "SBL"),
    ("SBL Sinusitis Tablets", "SBL"),
    ("SBL Spondya Tablets (Cervical)", "SBL"),
    ("SBL Stodal Cough Syrup", "SBL"),
    ("SBL Stresscom Tablets", "SBL"),
    ("SBL Tonsilat Tablets", "SBL"),
    ("SBL Tulsi Tablets", "SBL"),
    ("SBL Valeriana Tablets", "SBL"),
    ("SBL Vitamin B Complex Tablets", "SBL"),
    ("SBL Wormorid Tablets (Deworming)", "SBL"),
    # Dr. Reckeweg Specialty
    ("Reckeweg R1 Drops (Inflammation)", "Dr. Reckeweg"),
    ("Reckeweg R5 Drops (Cough)", "Dr. Reckeweg"),
    ("Reckeweg R6 Drops (Cold)", "Dr. Reckeweg"),
    ("Reckeweg R7 Drops (Liver)", "Dr. Reckeweg"),
    ("Reckeweg R9 Drops (Cough)", "Dr. Reckeweg"),
    ("Reckeweg R10 Drops (Menstrual)", "Dr. Reckeweg"),
    ("Reckeweg R14 Drops (Sleep)", "Dr. Reckeweg"),
    ("Reckeweg R16 Drops (Migraine)", "Dr. Reckeweg"),
    ("Reckeweg R20 Drops (Thyroid)", "Dr. Reckeweg"),
    ("Reckeweg R26 Drops (Hypertension)", "Dr. Reckeweg"),
    ("Reckeweg R30 Drops (Pain)", "Dr. Reckeweg"),
    ("Reckeweg R33 Drops (Heart)", "Dr. Reckeweg"),
    ("Reckeweg R40 Drops (Blood)", "Dr. Reckeweg"),
    ("Reckeweg R45 Drops (Toothache)", "Dr. Reckeweg"),
    ("Reckeweg R48 Drops (Thyroid)", "Dr. Reckeweg"),
    ("Reckeweg R50 Drops (Menstrual)", "Dr. Reckeweg"),
    ("Reckeweg R64 Drops (Arthritis)", "Dr. Reckeweg"),
    ("Reckeweg R67 Drops (Heart)", "Dr. Reckeweg"),
    ("Reckeweg R68 Drops (Backache)", "Dr. Reckeweg"),
    ("Reckeweg R71 Drops (Sleep)", "Dr. Reckeweg"),
    ("Reckeweg R72 Drops (Cervical)", "Dr. Reckeweg"),
    ("Reckeweg R74 Drops (Rheumatism)", "Dr. Reckeweg"),
    ("Reckeweg R82 Drops (Fungal)", "Dr. Reckeweg"),
    ("Reckeweg R89 Drops (Hair)", "Dr. Reckeweg"),
    ("Reckeweg R112 Drops (Diabetes)", "Dr. Reckeweg"),
    ("Reckeweg R122 Drops (Slimming)", "Dr. Reckeweg"),
    ("Reckeweg R130 Drops (Warts)", "Dr. Reckeweg"),
    ("Reckeweg R140 Drops (Psoriasis)", "Dr. Reckeweg"),
    ("Reckeweg R191 Drops (Anti-Smoking)", "Dr. Reckeweg"),
    ("Reckeweg R245 Drops (Varicose)", "Dr. Reckeweg"),
]

# ============================================================
# 3. ORGANIC HEALTH PRODUCTS
# ============================================================
organic_health_products = [
    # Organic Health Drinks & Tonics
    ("Organic Health Drink - Daily Wellness", "Organic India", "Bottle"),
    ("Organic Energy Booster Drink", "Nutriorg", "Bottle"),
    ("Organic Immunity Booster Syrup", "Patanjali", "Bottle"),
    ("Organic Liver Care Tonic", "Baidyanath", "Bottle"),
    ("Organic Brain Tonic", "Organic India", "Bottle"),
    ("Organic Heart Care Syrup", "Kapiva", "Bottle"),
    ("Organic Kidney Care Drink", "Nutriorg", "Bottle"),
    ("Organic Joint Care Tonic", "Baidyanath", "Bottle"),
    ("Organic Digestive Care Syrup", "Patanjali", "Bottle"),
    ("Organic Bone Health Tonic", "Organic India", "Bottle"),
    ("Organic Women's Health Tonic", "Kapiva", "Bottle"),
    ("Organic Men's Health Tonic", "Organic India", "Bottle"),
    ("Organic Kids Growth Tonic", "Nutriorg", "Bottle"),
    ("Organic Senior Wellness Tonic", "Baidyanath", "Bottle"),
    ("Organic Hair Care Tonic", "Patanjali", "Bottle"),
    ("Organic Skin Glow Tonic", "Kapiva", "Bottle"),
    ("Organic Weight Gain Tonic", "Nutriorg", "Bottle"),
    ("Organic Weight Loss Tonic", "Organic India", "Bottle"),
    ("Organic Diabetes Care Tonic", "Baidyanath", "Bottle"),
    ("Organic BP Care Tonic", "Patanjali", "Bottle"),
    ("Organic Cholesterol Care Tonic", "Kapiva", "Bottle"),
    ("Organic Stress Relief Tonic", "Organic India", "Bottle"),
    ("Organic Sleep Well Tonic", "Nutriorg", "Bottle"),
    ("Organic Memory Boost Tonic", "Baidyanath", "Bottle"),
    ("Organic Detox Tonic", "Organic India", "Bottle"),
    # Organic Protein & Supplements
    ("Organic Plant Protein Powder - Vanilla", "Nutriorg", "Box"),
    ("Organic Plant Protein Powder - Chocolate", "Nutriorg", "Box"),
    ("Organic Whey Protein - Natural", "Inlife", "Box"),
    ("Organic Soy Protein Isolate", "HealthKart", "Box"),
    ("Organic Pea Protein Powder", "Nutriorg", "Box"),
    ("Organic Hemp Protein Powder", "Nutiva", "Box"),
    ("Organic Brown Rice Protein", "Inlife", "Box"),
    ("Organic Protein Bar - Almond", "Plix", "Box"),
    ("Organic Protein Bar - Chocolate", "Plix", "Box"),
    ("Organic Protein Bar - Berry", "Plix", "Box"),
    ("Organic Energy Bar - Dates & Nuts", "Organic Tattva", "Box"),
    ("Organic Energy Bar - Oats & Honey", "Organic Tattva", "Box"),
    ("Organic Meal Replacement Shake", "Nutriorg", "Box"),
    ("Organic Mass Gainer - Vanilla", "HealthKart", "Box"),
    ("Organic Mass Gainer - Chocolate", "HealthKart", "Box"),
    ("Organic BCAA Powder", "Inlife", "Box"),
    ("Organic Pre Workout Powder", "Plix", "Box"),
    ("Organic Post Workout Recovery", "Nutriorg", "Box"),
    ("Organic Creatine Monohydrate", "Inlife", "Box"),
    ("Organic L-Glutamine Powder", "HealthKart", "Box"),
    ("Organic L-Arginine Powder", "Inlife", "Box"),
    # Organic Superfood Blends
    ("Organic Superfood Greens Blend", "Nutriorg", "Box"),
    ("Organic Red Superfood Blend", "Nutriorg", "Box"),
    ("Organic Berry Blast Blend", "Neuherbs", "Box"),
    ("Organic Detox Blend Powder", "Organic India", "Box"),
    ("Organic Immunity Blend Powder", "Organic India", "Box"),
    ("Organic Energy Blend Powder", "Kapiva", "Box"),
    ("Organic Beauty Blend Powder", "Neuherbs", "Box"),
    ("Organic Brain Boost Blend", "Organic India", "Box"),
    ("Organic Gut Health Blend", "Nutriorg", "Box"),
    ("Organic Heart Health Blend", "Kapiva", "Box"),
    ("Organic Joint Health Blend", "Baidyanath", "Box"),
    ("Organic Sleep Blend Powder", "Organic India", "Box"),
    ("Organic Stress Relief Blend", "Organic India", "Box"),
    ("Organic Weight Management Blend", "Neuherbs", "Box"),
    ("Organic Men's Vitality Blend", "Kapiva", "Box"),
    ("Organic Women's Hormone Blend", "Kapiva", "Box"),
    ("Organic Senior Vitality Blend", "Baidyanath", "Box"),
    ("Organic Kids Nutrition Blend", "Nutriorg", "Box"),
    ("Organic Athlete Performance Blend", "Plix", "Box"),
    ("Organic Daily Multivitamin Blend", "Organic India", "Box"),
    # Organic Herbal Teas
    ("Organic Green Tea - Tulsi", "Organic India", "Box"),
    ("Organic Green Tea - Ginger", "Organic India", "Box"),
    ("Organic Green Tea - Jasmine", "Organic India", "Box"),
    ("Organic Green Tea - Lemongrass", "Organic India", "Box"),
    ("Organic Green Tea - Mint", "Organic India", "Box"),
    ("Organic Green Tea - Original", "Organic India", "Box"),
    ("Organic Green Tea - Decaf", "Organic India", "Box"),
    ("Organic Green Tea - Matcha", "Organic India", "Box"),
    ("Organic Green Tea - Earl Grey", "Organic India", "Box"),
    ("Organic Herbal Tea - Chamomile", "Organic India", "Box"),
    ("Organic Herbal Tea - Peppermint", "Organic India", "Box"),
    ("Organic Herbal Tea - Hibiscus", "Organic India", "Box"),
    ("Organic Herbal Tea - Rose", "Organic India", "Box"),
    ("Organic Herbal Tea - Lavender", "Organic India", "Box"),
    ("Organic Herbal Tea - Sleep Well", "Organic India", "Box"),
    ("Organic Herbal Tea - Stress Free", "Organic India", "Box"),
    ("Organic Herbal Tea - Digestive", "Organic India", "Box"),
    ("Organic Herbal Tea - Immunity", "Organic India", "Box"),
    ("Organic Herbal Tea - Detox", "Organic India", "Box"),
    ("Organic Herbal Tea - Weight Loss", "Organic India", "Box"),
    ("Organic Herbal Tea - Cold & Cough", "Organic India", "Box"),
    ("Organic Herbal Tea - Liver Care", "Organic India", "Box"),
    ("Organic Tulsi Tea - Original", "Organic India", "Box"),
    ("Organic Tulsi Tea - Honey Chamomile", "Organic India", "Box"),
    ("Organic Tulsi Tea - Green", "Organic India", "Box"),
    ("Organic Tulsi Tea - Masala Chai", "Organic India", "Box"),
    ("Organic Tulsi Tea - Honey Ginger", "Organic India", "Box"),
    ("Organic Tulsi Tea - Pomegranate", "Organic India", "Box"),
    ("Organic Tulsi Tea - Sweet Lemon", "Organic India", "Box"),
    ("Organic Tulsi Tea - Sweet Rose", "Organic India", "Box"),
    ("Organic Tulsi Tea - Turmeric Ginger", "Organic India", "Box"),
    # Organic Wellness Capsules
    ("Organic Turmeric Curcumin Capsules", "Organic India", "Box"),
    ("Organic Ashwagandha KSM-66 Capsules", "Organic India", "Box"),
    ("Organic Holy Basil Capsules", "Organic India", "Box"),
    ("Organic Ginger Capsules", "Organic India", "Box"),
    ("Organic Garlic Capsules", "Organic India", "Box"),
    ("Organic Cinnamon Capsules", "Organic India", "Box"),
    ("Organic Fenugreek Capsules", "Organic India", "Box"),
    ("Organic Milk Thistle Capsules", "Organic India", "Box"),
    ("Organic Ginkgo Biloba Capsules", "Organic India", "Box"),
    ("Organic Ginseng Capsules", "Organic India", "Box"),
    ("Organic Saw Palmetto Capsules", "Organic India", "Box"),
    ("Organic Maca Root Capsules", "Organic India", "Box"),
    ("Organic Tribulus Capsules", "Organic India", "Box"),
    ("Organic Rhodiola Capsules", "Organic India", "Box"),
    ("Organic Bacopa Capsules", "Organic India", "Box"),
    ("Organic Cordyceps Capsules", "Organic India", "Box"),
    ("Organic Reishi Mushroom Capsules", "Organic India", "Box"),
    ("Organic Lion's Mane Capsules", "Organic India", "Box"),
    ("Organic Chaga Mushroom Capsules", "Organic India", "Box"),
    ("Organic Turkey Tail Capsules", "Organic India", "Box"),
    ("Organic Elderberry Capsules", "Organic India", "Box"),
    ("Organic Echinacea Capsules", "Organic India", "Box"),
    ("Organic Valerian Root Capsules", "Organic India", "Box"),
    ("Organic Melatonin Capsules", "Organic India", "Box"),
    ("Organic 5-HTP Capsules", "Organic India", "Box"),
    ("Organic L-Theanine Capsules", "Organic India", "Box"),
    ("Organic GABA Capsules", "Organic India", "Box"),
    ("Organic Probiotic Capsules", "Organic India", "Box"),
    ("Organic Prebiotic Capsules", "Organic India", "Box"),
    ("Organic Digestive Enzymes Capsules", "Organic India", "Box"),
    # Organic Multivitamins
    ("Organic Multivitamin Men Capsules", "Nutriorg", "Box"),
    ("Organic Multivitamin Women Capsules", "Nutriorg", "Box"),
    ("Organic Multivitamin Senior Capsules", "Nutriorg", "Box"),
    ("Organic Multivitamin Kids Syrup", "Nutriorg", "Bottle"),
    ("Organic Multivitamin Kids Gummies", "Nutriorg", "Box"),
    ("Organic Prenatal Multivitamin", "Nutriorg", "Box"),
    ("Organic Postnatal Multivitamin", "Nutriorg", "Box"),
    ("Organic Vitamin C Capsules", "Nutriorg", "Box"),
    ("Organic Vitamin D3 Capsules", "Nutriorg", "Box"),
    ("Organic Vitamin B12 Capsules", "Nutriorg", "Box"),
    ("Organic Vitamin E Capsules", "Nutriorg", "Box"),
    ("Organic Vitamin K2 Capsules", "Nutriorg", "Box"),
    ("Organic Vitamin A Capsules", "Nutriorg", "Box"),
    ("Organic B Complex Capsules", "Nutriorg", "Box"),
    ("Organic Folate Capsules", "Nutriorg", "Box"),
    ("Organic Iron Capsules", "Nutriorg", "Box"),
    ("Organic Calcium Magnesium Capsules", "Nutriorg", "Box"),
    ("Organic Zinc Capsules", "Nutriorg", "Box"),
    ("Organic Magnesium Capsules", "Nutriorg", "Box"),
    ("Organic Selenium Capsules", "Nutriorg", "Box"),
    ("Organic Copper Capsules", "Nutriorg", "Box"),
    ("Organic Iodine Capsules", "Nutriorg", "Box"),
    ("Organic Chromium Capsules", "Nutriorg", "Box"),
    ("Organic Molybdenum Capsules", "Nutriorg", "Box"),
    ("Organic Boron Capsules", "Nutriorg", "Box"),
    ("Organic Vanadium Capsules", "Nutriorg", "Box"),
    ("Organic Silica Capsules", "Nutriorg", "Box"),
    ("Organic Boron Complex", "Nutriorg", "Box"),
    ("Organic Trace Minerals", "Nutriorg", "Box"),
    ("Organic Fulvic Acid", "Nutriorg", "Bottle"),
    # Organic Beauty & Skincare
    ("Organic Rose Water Toner", "Organic Tattva", "Bottle"),
    ("Organic Aloe Vera Gel", "Patanjali", "Tube"),
    ("Organic Vitamin C Serum", "Neuherbs", "Bottle"),
    ("Organic Hyaluronic Acid Serum", "Neuherbs", "Bottle"),
    ("Organic Retinol Serum", "Neuherbs", "Bottle"),
    ("Organic Niacinamide Serum", "Neuherbs", "Bottle"),
    ("Organic Face Wash - Neem", "Patanjali", "Tube"),
    ("Organic Face Wash - Aloe", "Patanjali", "Tube"),
    ("Organic Face Wash - Charcoal", "Neuherbs", "Tube"),
    ("Organic Face Cream - Anti Aging", "Neuherbs", "Tube"),
    ("Organic Face Cream - Moisturizing", "Patanjali", "Tube"),
    ("Organic Face Cream - Whitening", "Neuherbs", "Tube"),
    ("Organic Sunscreen SPF 30", "Neuherbs", "Tube"),
    ("Organic Sunscreen SPF 50", "Neuherbs", "Tube"),
    ("Organic Hair Oil - Bhringraj", "Patanjali", "Bottle"),
    ("Organic Hair Oil - Amla", "Patanjali", "Bottle"),
    ("Organic Hair Oil - Coconut", "Organic Tattva", "Bottle"),
    ("Organic Hair Oil - Castor", "Organic Tattva", "Bottle"),
    ("Organic Hair Oil - Almond", "Organic Tattva", "Bottle"),
    ("Organic Hair Oil - Jojoba", "Organic Tattva", "Bottle"),
    ("Organic Hair Oil - Argan", "Organic Tattva", "Bottle"),
    ("Organic Shampoo - Aloe", "Patanjali", "Bottle"),
    ("Organic Shampoo - Reetha", "Patanjali", "Bottle"),
    ("Organic Shampoo - Bhringraj", "Patanjali", "Bottle"),
    ("Organic Conditioner - Aloe", "Patanjali", "Bottle"),
    ("Organic Conditioner - Bhringraj", "Patanjali", "Bottle"),
    ("Organic Hair Mask - Amla", "Neuherbs", "Tube"),
    ("Organic Body Lotion - Shea", "Organic Tattva", "Bottle"),
    ("Organic Body Lotion - Cocoa", "Organic Tattva", "Bottle"),
    ("Organic Body Wash - Neem", "Patanjali", "Bottle"),
    ("Organic Body Wash - Aloe", "Patanjali", "Bottle"),
    ("Organic Hand Cream", "Neuherbs", "Tube"),
    ("Organic Foot Cream", "Neuherbs", "Tube"),
    ("Organic Lip Balm - Beeswax", "Organic Tattva", "Tube"),
    ("Organic Lip Balm - Coconut", "Organic Tattva", "Tube"),
    ("Organic Lip Balm - Shea", "Organic Tattva", "Tube"),
    ("Organic Lip Balm - Strawberry", "Organic Tattva", "Tube"),
    ("Organic Body Scrub - Coffee", "Neuherbs", "Tube"),
    ("Organic Body Scrub - Walnut", "Neuherbs", "Tube"),
    ("Organic Face Scrub - Apricot", "Neuherbs", "Tube"),
    ("Organic Face Mask - Clay", "Neuherbs", "Tube"),
    ("Organic Face Mask - Charcoal", "Neuherbs", "Tube"),
    ("Organic Face Mask - Turmeric", "Neuherbs", "Tube"),
]

# Build all new products
new_products = []
next_id = max_id + 1

# Organic products -> sub_category: "Organic"
for name, mfr, unit in organic_products:
    if "Juice" in name or "Tonic" in name or "Syrup" in name or "Vinegar" in name or "Drink" in name or "Honey" in name:
        dosage_form = "Syrup"
    elif "Powder" in name:
        dosage_form = "Powder"
    elif "Capsules" in name or "Tablets" in name:
        dosage_form = "Capsule"
    else:
        dosage_form = "Other"
    new_products.append(make_product(next_id, name, "Organic", mfr, dosage_form, unit, 1))
    next_id += 1

# Homeopathic products -> sub_category: "Homeopathic"
for name, mfr in homeopathic_products:
    parts = name.split()
    if "Mother Tincture" in name or "Drops" in name or (parts and parts[-1] == "Q"):
        dosage_form = "Drop"
    elif "Tablets" in name:
        dosage_form = "Tablet"
    elif "Syrup" in name or "Tonic" in name:
        dosage_form = "Syrup"
    elif "Eye Drops" in name:
        dosage_form = "Drop"
    else:
        dosage_form = "Other"
    new_products.append(make_product(next_id, name, "Homeopathic", mfr, dosage_form, "Vial", 1))
    next_id += 1

# Organic Health products -> sub_category: "Organic Health"
for name, mfr, unit in organic_health_products:
    if "Capsules" in name or "Tablets" in name:
        dosage_form = "Capsule"
    elif "Powder" in name or "Blend" in name or "Bar" in name or "Gummies" in name:
        dosage_form = "Powder"
    elif "Syrup" in name or "Tonic" in name or "Juice" in name or "Drink" in name or "Serum" in name or "Water" in name:
        dosage_form = "Syrup"
    elif "Oil" in name:
        dosage_form = "Other"
    elif "Tea" in name:
        dosage_form = "Powder"
    elif "Gel" in name or "Cream" in name or "Wash" in name or "Scrub" in name or "Mask" in name or "Lotion" in name or "Balm" in name:
        dosage_form = "Cream"
    elif "Shampoo" in name or "Conditioner" in name:
        dosage_form = "Syrup"
    else:
        dosage_form = "Other"
    new_products.append(make_product(next_id, name, "Organic Health", mfr, dosage_form, unit, 1))
    next_id += 1

print(f"New Organic products: {sum(1 for p in new_products if p['sub_category'] == 'Organic')}")
print(f"New Homeopathic products: {sum(1 for p in new_products if p['sub_category'] == 'Homeopathic')}")
print(f"New Organic Health products: {sum(1 for p in new_products if p['sub_category'] == 'Organic Health')}")
print(f"Total new products: {len(new_products)}")

# Append
all_products = existing + new_products
print(f"Total products after append: {len(all_products)}")

with open(MEDICINES_PATH, "w", encoding="utf-8") as f:
    json.dump(all_products, f, ensure_ascii=False, separators=(",", ": "))

print("Done. medicines.json updated.")

# Verify
with open(MEDICINES_PATH, "r", encoding="utf-8") as f:
    verify = json.load(f)
print(f"Verification - total products: {len(verify)}")
subcats = {}
for item in verify:
    sc = item.get("sub_category", "")
    if sc not in subcats:
        subcats[sc] = 0
    subcats[sc] += 1
for k in sorted(subcats.keys()):
    print(f"  {repr(k)}: {subcats[k]}")
