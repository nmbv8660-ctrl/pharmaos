import type { Medicine, Supplier, Seller, Patient, Prescription, Inventory, Expense } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36).substr(-4);

// ============================================================
// PRE-LOADED MEDICINE CATALOG — 950 medicines (A-Z series)
// Only Name, Category, Manufacturer filled.
// Price, Stock, Expiry added by store via AI (delivery scanner, price estimator)
// ============================================================
export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med-a1', name: 'Arnil', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Brookes',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a2', name: 'Artifen', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a3', name: 'Advacort Ointment', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a4', name: 'AV-Sartan 10 mg/ 160 mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a5', name: 'Aidra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a6', name: 'Acabel', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Continental Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a7', name: 'Atcam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a8', name: 'Apranax', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a9', name: 'Aproxen DS', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a10', name: 'Axicam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a11', name: 'Adronil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a12', name: 'Aurora', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a13', name: 'Abriva 400mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a14', name: 'Anplag', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a15', name: 'Arixtra 2.5mg Pre filled Syringe 5ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a16', name: 'Anvol', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a17', name: 'Anvol 2.5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a18', name: 'Awzi', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a19', name: 'Amlo-Q', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a20', name: 'Adablizer', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a21', name: 'Acnes Scar Care', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Rohto Mentholatum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a22', name: 'Aqua D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Matrix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a23', name: 'AD Folic 600mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a24', name: 'Adapco Forte Gel 15G', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a25', name: 'Apizyt 120 ml syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Hinucon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a26', name: 'Aquavit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilson\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a27', name: 'Alcuflex 550mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a28', name: 'Amorin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a29', name: 'Actifed-DM', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a30', name: 'Avsar', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a31', name: 'Ampress 10mg Tablet', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a32', name: 'Aminovel 600mg Injection', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Otsuka',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a33', name: 'Atenolol 100mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a34', name: 'Alzilo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a35', name: 'Amgydex Eye Drop 5ml', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Kobec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a36', name: 'Actiflor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a37', name: 'Ampiclox Drop 90mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a38', name: 'Awardin Plus', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Werick',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a39', name: 'Amgy', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Kobec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a40', name: 'Amlocard 10', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a41', name: 'A2A', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilson\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a42', name: 'Amlocard 5', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a43', name: 'Amclav', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a44', name: 'Acetra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a45', name: 'Angiwell', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a46', name: 'Acicon', generic_name: '', brand: '',
    category: 'Gastro', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a47', name: 'AM-Telsan', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a48', name: 'Aminophylline', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a49', name: 'Agolix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hirani\'s Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a50', name: 'Aireez', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a51', name: 'Amisped', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a52', name: 'Asthiven', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Scilife',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a53', name: 'Avsar Plus', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a54', name: 'Advacort 0.1% 10g', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a55', name: 'Amoxil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a56', name: 'Atorva', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a57', name: 'Arynoin-Plus Gel 10g', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Pharma Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a58', name: 'Amico-M Sugar Free', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a59', name: 'Atmos', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a60', name: 'Amity', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a61', name: 'Advance', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a62', name: 'Amak', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hudson Pharma\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a63', name: 'Atem', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Chiesi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a64', name: 'Adapco', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a65', name: 'Avodart', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a66', name: 'All Purpose Nipple Ointment (APNO)', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Nigehban',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a67', name: 'Amodip', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a68', name: 'Amoxi-Clav', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sandoz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a69', name: 'Azocam', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Le Mendoza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a70', name: 'Am-Descol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a71', name: 'Amodip-V', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a72', name: 'Aproxen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a73', name: 'Alfa-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a74', name: 'Abri Flex Adult Pull-up - Extra Large', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a75', name: 'Amodip.', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a76', name: 'Agnar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a77', name: 'Aquazole', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a78', name: 'Altin-Met', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a79', name: 'Aripan', generic_name: '', brand: '',
    category: 'Neurology', sub_category: '', manufacturer: 'Cell Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a80', name: 'Aceclocare', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Titlis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a81', name: 'Acuron', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Brookes',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a82', name: 'Apitent', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sois Life Sciences',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a83', name: 'Avaam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a84', name: 'Alkeris-SR', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a85', name: 'A-Glip', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a86', name: 'Acukat', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a87', name: 'Azineu', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neutro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a88', name: 'Artem Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a89', name: 'Adrance-M', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a90', name: 'Amsart', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a91', name: 'Amis', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rite pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a92', name: 'Adrance', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a93', name: 'Admit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a94', name: 'Aminoleban Liquid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Otsuka',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a95', name: 'Atizor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hirani\'s Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a96', name: 'Alkeris', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a97', name: 'Antial', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a98', name: 'Av-Sartan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a99', name: 'Actrac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Serving Health Pakistan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a100', name: 'Advit-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a101', name: 'Aromek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Galaxy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a102', name: 'Afdol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a103', name: 'Algocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a104', name: 'All-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a105', name: 'Avec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a106', name: 'Azocam-DS', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Le Mendoza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a107', name: 'Amstan', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Scilife',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a108', name: 'Address', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Scotmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a109', name: 'Abriva Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a110', name: 'ARBI', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a111', name: 'ARBI-D', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a112', name: 'Acefyl 60 ml (brown)', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a113', name: 'Azitma', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a114', name: 'Avega', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'hanzala pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a115', name: 'Actrapid HM Penfill', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Novo Nordisk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a116', name: 'Alphacoline', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a117', name: 'Aromasin 25 mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a118', name: 'Ansaid 100mg Tablet', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a119', name: 'Actogin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a120', name: 'Arinac Forte', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a121', name: 'Aripip 10mg', generic_name: '', brand: '',
    category: 'Neurology', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a122', name: 'Adalat LA', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a123', name: 'Arinac Tab', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a124', name: 'Aripip 15mg', generic_name: '', brand: '',
    category: 'Neurology', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a125', name: 'Arimidex 1mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a126', name: 'Avelox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a127', name: 'Atarax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a128', name: 'Ascard Plus', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a129', name: 'Alp', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a130', name: 'Amoxil 250 Mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a131', name: 'Alphagan', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Wyeth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a132', name: 'Adoxa 100mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharma Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a133', name: 'Axcin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a134', name: 'Alfa-D 0.5mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a135', name: 'Azomax', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a136', name: 'Artholex Advanced', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Celven Life Sciences',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a137', name: 'Aerokast', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a138', name: 'Advantan Fatty Ointment', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a139', name: 'Advantan Ointment', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a140', name: 'Augmentin  Infant Drops 62.5mg/ml', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a141', name: 'Anafortan Plus', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a142', name: 'Ampress 5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a143', name: 'Acicon 20mg', generic_name: '', brand: '',
    category: 'Gastro', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a144', name: 'Acylex 200mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a145', name: 'Ampiclox Syrup 250mg/ 5ml', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a146', name: 'Ampiclox 250mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a147', name: 'Ampiclox 500mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a148', name: 'Apsin 40mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saffron',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a149', name: 'Acylex 400mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a150', name: 'Abocal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a151', name: 'Acyclovir', generic_name: '', brand: '',
    category: 'Antiviral', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a152', name: 'ACYLEX (Acyclovir) 200mg/5ml 60 ML SUSPENSION', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a153', name: 'Advantan Cream 10g', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a154', name: 'Aerokast 4mg Tab', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a155', name: 'Augmentin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a156', name: 'Aerokast Powder Sachet 4mg', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a157', name: 'AMOXIL FORTE 250mg 90 ML SYP', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a158', name: 'Amplus 500mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a159', name: 'Aerokast 5mg Tab', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a160', name: 'Antolol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a161', name: 'Atenorm', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a162', name: 'Atlin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a163', name: 'Actim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a164', name: 'Amaryl', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a165', name: 'Amaryl M S.R', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a166', name: 'Amaryl-M.S.R', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a167', name: 'Andrex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'OBS',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a168', name: 'Atcomid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a169', name: 'Albizole', generic_name: '', brand: '',
    category: 'Antifungal', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a170', name: 'Acetofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a171', name: 'Ambrogesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a172', name: 'Agile', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a173', name: 'Analar', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a174', name: 'Angiotan H', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a175', name: 'Advant', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a176', name: 'Advantec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a177', name: 'Aprovel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a178', name: 'Adenuric', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G. Fazul Ellahie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a179', name: 'Atconate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a180', name: 'Aldomet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'OBS',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a181', name: 'Azotek', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Saffron',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a182', name: 'Azopt', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a183', name: 'Afoxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a184', name: 'Acireg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a185', name: 'Arysa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a186', name: 'Axesom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a187', name: 'Axid Neo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a188', name: 'Acnesafe', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a189', name: 'Acsolve', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a190', name: 'Amclav Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a191', name: 'Amclav-DS', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a192', name: 'Augmentin DS 312.50mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a193', name: 'Augmentin BD', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a194', name: 'Augmentin BD 1000mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a195', name: 'Amgydex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Kobec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a196', name: 'Aloc', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a197', name: 'Alofex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Derma Techno',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a198', name: 'Atiza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a199', name: 'Avil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a200', name: 'Amdaquin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a201', name: 'A-Fantrine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a202', name: 'Artem', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a203', name: 'Artemex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a204', name: 'Arteza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a205', name: 'A-Fantrine Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a206', name: 'A-Fantrine BD', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a207', name: 'Arceva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a208', name: 'Arceva Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a209', name: 'Artelum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a210', name: 'Artem Plus 60ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a211', name: 'Artem DS Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a212', name: 'Artemex L Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a213', name: 'Artheget', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a214', name: 'Artheget-DS', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a215', name: 'Artedoxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a216', name: 'Artesul', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a217', name: 'Artepip', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a218', name: 'Avanep', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a219', name: 'Athofix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zaka Healthcare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a220', name: 'Azibect', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bryon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a221', name: 'Azicure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a222', name: 'Azilis', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Titlis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a223', name: 'Azocin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a224', name: 'Azogil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Glitz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a225', name: 'Acetin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a226', name: 'Asset', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Crystolite Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a227', name: 'Acne-Lene', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a228', name: 'Adapco cream', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a229', name: 'Adapco Forte Gel', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a230', name: 'Amikacin Inj', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a231', name: 'Amikacin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a232', name: 'Amikin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a233', name: 'Amisul', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ophth Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a234', name: 'Amkay', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a235', name: 'Arix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tabletros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a236', name: 'Arynoin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a237', name: 'Atractin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a238', name: 'Asilix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a239', name: 'Atcoflox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a240', name: 'Allerwood', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a241', name: 'Arlufa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a242', name: 'Artecxin Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a243', name: 'Artecxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a244', name: 'Artelum Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a245', name: 'Acizol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Leo-Zam Zam',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a246', name: 'Abnil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a247', name: 'Actrapid HM Vial', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Novo Nordisk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a248', name: 'Apidra', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a249', name: 'Amper', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexpharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a250', name: 'Amygra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tabroos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a251', name: 'Aldactone', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a252', name: 'Aldactone-A', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a253', name: 'Acylex 5%', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a254', name: 'Angiwell - XR 500 mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'OBS',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a255', name: 'Acdermin Gel', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a256', name: 'Aerocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Raazee',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a257', name: 'Abzid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a258', name: 'Abex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a259', name: 'Aczon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a260', name: 'Amizone', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a261', name: 'Amtraxa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a262', name: 'Aventriax', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a263', name: 'AD Folic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a264', name: 'Acecol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a265', name: 'Acelish', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a266', name: 'Acelo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Maple',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a267', name: 'Acemed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a268', name: 'Acenac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G. Fazul Ellahie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a269', name: 'Airtal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a270', name: 'Airtal ER', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a271', name: 'Antiflam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a272', name: 'Artimov-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a273', name: 'Aaram', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a274', name: 'Arsofin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a275', name: 'Artho', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a276', name: 'Annuva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a277', name: 'Acefyl Cough', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a278', name: 'Ascard', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a279', name: 'Atarax 10mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a280', name: 'Arinac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a281', name: 'Arrange Product', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dawaai',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a282', name: 'Amoxil Drops', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a283', name: 'Acefyl wet Cough 60 ml -125', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a284', name: 'Algaphan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a285', name: 'Alkacitron', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a286', name: 'Artedoxin-P', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a287', name: 'Aria', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a288', name: 'Asfen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Remington',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a289', name: 'Asperfin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Davis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a290', name: 'Asthotifen', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a291', name: 'Acetopril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a292', name: 'Aldactazide', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a293', name: 'Anamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a294', name: 'Avorek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a295', name: 'Artilide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a296', name: 'Anapaz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a297', name: 'Aslow-81', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a298', name: 'Angised', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a299', name: 'Acefyl (Wet Cough)', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a300', name: 'Amplus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a301', name: 'Ardfenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a302', name: 'Ardi', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a303', name: 'Arthonil', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a304', name: 'Axflam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a305', name: 'Axifen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a306', name: 'Arcox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'MAQ',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a307', name: 'Atcopram 10mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a308', name: 'Adaxit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a309', name: 'Acti-joint', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Acti-Med Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a310', name: 'Arthicare', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a311', name: 'Arthroflex Max', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a312', name: 'Aksofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a313', name: 'Ambrofen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a314', name: 'Artijesic', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Medisearch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a315', name: 'Arufen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Progressive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a316', name: 'Azofin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Al Kemy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a317', name: 'Ariva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a318', name: 'Aponip', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Inno Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a319', name: 'Artex', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a320', name: 'Articam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a321', name: 'Al-Napro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a322', name: 'Alidase', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Olive Health Care',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a323', name: 'Anaprox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a324', name: 'Aprogesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a325', name: 'Aprolex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a326', name: 'Arthrox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a327', name: 'Artic', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a328', name: 'Athroxen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Don Valley',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a329', name: 'Amsolide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a330', name: 'Analid', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a331', name: 'Aksocam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a332', name: 'Anarom', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Caylex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a333', name: 'Arcam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a334', name: 'Albocam', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a335', name: 'Antixin', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a336', name: 'Afloxan', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'PCW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a337', name: 'ACT-HIB', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a338', name: 'Agrippal S1', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a339', name: 'Amvax-B', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Chiron Biocine-Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a340', name: 'Avaxim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a341', name: 'Azafrine 50 mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Al Habib',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a342', name: 'Amtas', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a343', name: 'Albumin Human 100ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a344', name: 'Albumin Human 50ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a345', name: 'Airflo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a346', name: 'Axal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a347', name: 'Avor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PCW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a348', name: 'Accutane', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Aims Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a349', name: 'Acnewin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a350', name: 'Arbev', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a351', name: 'Alogel Soft Gel capsules', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a352', name: 'Ambac 0.75mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a353', name: 'Ambac 1.5 gm', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a354', name: 'Actifed-P Cold', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a355', name: 'Analphene', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a356', name: 'Analin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a357', name: 'Ashtec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a358', name: 'Astadol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asta RL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a359', name: 'Atopalm Moisturizing Body Wash 300ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Others',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a360', name: 'Angiocard SR', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biogenics',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a361', name: 'Amparcet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aims Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a362', name: 'Axamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a363', name: 'Amole Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a364', name: 'Apecirin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alfalah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a365', name: 'Ascamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Eros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a366', name: 'Aspirin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a367', name: 'Amphiline', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a368', name: 'Asmolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Irza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a369', name: 'Aeromax', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a370', name: 'Airex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a371', name: 'Airvent', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a372', name: 'Albokast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a373', name: 'Alerkast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medifine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a374', name: 'Allerkast', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a375', name: 'Alukast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a376', name: 'Amacure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a377', name: 'Asfree', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a378', name: 'Asmakast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a379', name: 'Asmax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a380', name: 'Astel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a381', name: 'Awakast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a382', name: 'Aerolin', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a383', name: 'Astamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a384', name: 'Asthamol', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Epoch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a385', name: 'Asmanyl', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a386', name: 'Asthalin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Eros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a387', name: 'Adipen', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a388', name: 'Anifed Tab Retard', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tread Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a389', name: 'Adalat CC Tab', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a390', name: 'Alevia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a391', name: 'Adora Tablet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dyson R L',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a392', name: 'Alprazolam 0.5mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pacific Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a393', name: 'Asunra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a394', name: 'Always Diamond Ultra Thin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Always',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a395', name: 'Actemra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roche',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a396', name: 'Astaxan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'reign',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a397', name: 'AfterBiotic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a398', name: 'Acnot', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a399', name: 'Adriblastina', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a400', name: 'Artelac Nighttime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bausch + Lomb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a401', name: 'Artelac Advanced', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bausch + Lomb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a402', name: 'Antine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a403', name: 'Avastin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Roche',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a404', name: 'AZM', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a405', name: 'Adalat Retard', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a406', name: 'Alcaine', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Alcon Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a407', name: 'Ativan', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wyeth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a408', name: 'Azolam 0.5mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Martin Dow Marker',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a409', name: 'AD3 Supreme Vitamin D3', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sunplus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a410', name: 'Arthrotec', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a411', name: 'Amax Oral', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Matrix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a412', name: 'Avamys', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a413', name: 'Atopalm Moisturizing Body Lotion', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atopalm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a414', name: 'Avsar 80mg/5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a415', name: 'Amoxi- Clav', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a416', name: 'AMOXIL Forte 250 MG/5ML', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a417', name: 'Ativan 2mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wyeth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a418', name: 'Analgesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a419', name: 'Arcalion', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Servier',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a420', name: 'Aksopressor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a421', name: 'Atelor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a422', name: 'ATN', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Flow Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a423', name: 'Atril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a424', name: 'Amarit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Reko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a425', name: 'Amarit Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Reko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a426', name: 'Aknal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akhai',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a427', name: 'Acugesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AL-Hameed',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a428', name: 'Adolan Sr', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a429', name: 'Adolan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a430', name: 'Abocain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a431', name: 'Anacaine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a432', name: 'Abaglin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a433', name: 'Abapen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a434', name: 'Aropen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a435', name: 'Albotram', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a436', name: 'Abalin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a437', name: 'Amtec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a438', name: 'Apimate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'TG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a439', name: 'Awapram', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a440', name: 'Acneklin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Ipharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a441', name: 'Acnemycin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a442', name: 'Atramed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a443', name: 'Atrelax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a444', name: 'Acetor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neo Medix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a445', name: 'Angesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a446', name: 'Arcozid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a447', name: 'Arilax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a448', name: 'Angiotan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a449', name: 'Amlortan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a450', name: 'Atasart', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Hansel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a451', name: 'AHT', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a452', name: 'AHT DIU', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a453', name: 'Aceartin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a454', name: 'Angilock', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Venus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a455', name: 'Anhibit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a456', name: 'Anhibit Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a457', name: 'Artazide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a458', name: 'Adronate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a459', name: 'Albonate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a460', name: 'Alendrate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a461', name: 'Alendroflex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a462', name: 'Alendroflex D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a463', name: 'Aminomux', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Segionior',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a464', name: 'Aredia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a465', name: 'Actonel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a466', name: 'Azebone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a467', name: 'Aclasta', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a468', name: 'Asterotide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aster',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a469', name: 'Aldopa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Irza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a470', name: 'Azopik', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a471', name: 'Azores', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a472', name: 'Azorox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Caylex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a473', name: 'Azotag', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a474', name: 'Azotine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a475', name: 'Azour', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mercy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a476', name: 'Azowin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a477', name: 'Azoxin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Flow Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a478', name: 'Azrocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Obasons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a479', name: 'Azrowin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a480', name: 'Aztrix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a481', name: 'Azure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a482', name: 'Azza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a483', name: 'Alercid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a484', name: 'Amiclar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a485', name: 'Apro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a486', name: 'Apticlar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a487', name: 'Arithro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a488', name: 'Arket', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Inno Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a489', name: 'Awaclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a490', name: 'Anthracin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a491', name: 'Aropotin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gene-Tech',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a492', name: 'Acifre', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a493', name: 'Aciloc', generic_name: '', brand: '',
    category: 'Gastro', sub_category: '', manufacturer: 'Medipak',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a494', name: 'Actif', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Webros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a495', name: 'Albomep', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a496', name: 'Anvil Off', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Inno Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a497', name: 'Artek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a498', name: 'Avinza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a499', name: 'Awa-Block', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a500', name: 'Aksotran Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a501', name: 'Albrotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a502', name: 'Amtril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a503', name: 'Amtril Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a504', name: 'Atroxylate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a505', name: 'Act-On', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Qintar Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a506', name: 'Al-Pridone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a507', name: 'Almedon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a508', name: 'Ambrilium', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a509', name: 'Appdom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a510', name: 'Ardilium', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a511', name: 'Acneclin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Medisearch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a512', name: 'Austaclin-T', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a513', name: 'Amo-Clav', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a514', name: 'Amtran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gaba',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a515', name: 'Atrotil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a516', name: 'Avifix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Radium',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a517', name: 'Amoxilite Plus', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a518', name: 'Augmiclave', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a519', name: 'Aloret', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a520', name: 'Aerius', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Dermagen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a521', name: 'Adine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a522', name: 'Afex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaheen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a523', name: 'Alerfex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a524', name: 'Allerfedin', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Healthtek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a525', name: 'Allergia', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a526', name: 'Allergofex', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Leads Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a527', name: 'Alofast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a528', name: 'Alzera', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a529', name: 'Aspen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zephyr Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a530', name: 'Axodine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Grays',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a531', name: 'Atoxan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a532', name: 'Afrovil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a533', name: 'Alergifen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neutro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a534', name: 'Amrovil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a535', name: 'Ann-Vil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Venus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a536', name: 'Avedex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Murfy Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a537', name: 'Avilon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Harmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a538', name: 'Amoquine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Progressive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a539', name: 'Antimal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a540', name: 'Armizol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a541', name: 'Arteblax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a542', name: 'Arteg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a543', name: 'Artemax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a544', name: 'Artimet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a545', name: 'Artinex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a546', name: 'Artiwin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a547', name: 'A-Mal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a548', name: 'Akilum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Glitz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a549', name: 'Alar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a550', name: 'Altamal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a551', name: 'Alumax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a552', name: 'Amalar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a553', name: 'Antamol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a554', name: 'Antimal Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a555', name: 'Armizol Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a556', name: 'Arteblax L', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a557', name: 'Artecap', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ottoman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a558', name: 'Artedan Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a559', name: 'Artefrost', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hamaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a560', name: 'Artemax Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a561', name: 'Artemax Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a562', name: 'Artemef', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a563', name: 'Artemef Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a564', name: 'Artemet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a565', name: 'Artemex L Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a566', name: 'Artemose Extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a567', name: 'Artemose Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a568', name: 'Artemose', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a569', name: 'Artepearl', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pearl',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a570', name: 'Arther Forte', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Focus & Rulz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a571', name: 'Arther', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Focus & Rulz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a572', name: 'Arther Ds', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Focus & Rulz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a573', name: 'Arti', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a574', name: 'Arti Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a575', name: 'Arti Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a576', name: 'Artequine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a577', name: 'Acasia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexpharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a578', name: 'Acim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a579', name: 'Akzith', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a580', name: 'Albocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a581', name: 'Alide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a582', name: 'Aptimac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a583', name: 'Austa-Z', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a584', name: 'Axalina', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a585', name: 'Azal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jaens',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a586', name: 'Azaltic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a587', name: 'Azelide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Regent',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a588', name: 'Azibac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mcolson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a589', name: 'Azicap', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a590', name: 'Azidose', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaheen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a591', name: 'Azigood', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Goodman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a592', name: 'Azilite', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Webros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a593', name: 'Azimik', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Biocare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a594', name: 'Azimycin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a595', name: 'Aziotic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Everest',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a596', name: 'Azirol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Xemberg',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a597', name: 'Azirom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a598', name: 'Aziromycin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nawab Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a599', name: 'Azisia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a600', name: 'Azit', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Raazee',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a601', name: 'Azitab', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a602', name: 'Azitek', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a603', name: 'Azitral', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a604', name: 'Azixun', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a605', name: 'Azizen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medizan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a606', name: 'Azizox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a607', name: 'Azo', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a608', name: 'Azobit', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a609', name: 'Azobrain', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'ACE',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a610', name: 'Azocure', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a611', name: 'Azoheim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pakheim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a612', name: 'Azolib', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a613', name: 'Azom', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bio Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a614', name: 'Azomexin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a615', name: 'Azomin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a616', name: 'Azomycin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a617', name: 'Acisor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a618', name: 'Acitrelex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a619', name: 'Acne Pearl Tropical', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Pearl',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a620', name: 'Aroleen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a621', name: 'Adefo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a622', name: 'Adeowin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a623', name: 'Adgen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gene-Tech',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a624', name: 'Adrowin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a625', name: 'Aika', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a626', name: 'Amicin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a627', name: 'Amifate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Caraway',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a628', name: 'Amikamed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ACE',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a629', name: 'Amikaneu', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neutro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a630', name: 'Amikarex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a631', name: 'Amikaye', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a632', name: 'Aminocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a633', name: 'Amiwise', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a634', name: 'Amizin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a635', name: 'Amkeen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Drugs Inn',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a636', name: 'Anfotericina FADA', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medinet',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a637', name: 'Alergo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a638', name: 'Allermine', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a639', name: 'Augmentin Inj 1.2g 1Vial', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a640', name: 'Anferon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a641', name: 'Accure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dermagen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a642', name: 'Acno', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a643', name: 'Acnoren', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a644', name: 'Aknefin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a645', name: 'Atcon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wisdom',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a646', name: 'Auspogen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a647', name: 'A-Flox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Laderly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a648', name: 'Alfumet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a649', name: 'Anaf', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Vega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a650', name: 'Ansaid', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a651', name: 'Ambrodic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a652', name: 'Amfic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a653', name: 'Asmofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a654', name: 'Aculac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a655', name: 'Al-Culose', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a656', name: 'Alogen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a657', name: 'Accion', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a658', name: 'Aksoton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a659', name: 'Alberta', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tagma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a660', name: 'Allest', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a661', name: 'Anso', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a662', name: 'Anzole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shawan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a663', name: 'Arcozol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a664', name: 'Aksolox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a665', name: 'Alboflox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a666', name: 'Aligant', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a667', name: 'Alixin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a668', name: 'Alovic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a669', name: 'Anlev', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Crystolite Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a670', name: 'Anton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a671', name: 'Awarax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a672', name: 'Axolox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Qintar Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a673', name: 'Alfalor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wisdom',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a674', name: 'Allorat', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a675', name: 'Alor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a676', name: 'Armer', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Goodman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a677', name: 'Androcur', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a678', name: 'Abdol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sapient',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a679', name: 'Acezole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'TG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a680', name: 'Alpazol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a681', name: 'Amop', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a682', name: 'Anmol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roryan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a683', name: 'Anzatax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a684', name: 'Actrapid Penfill Cartridges', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Novo Nordisk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a685', name: 'Acelar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'SiTech',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a686', name: 'Aksopril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a687', name: 'Accupril', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a688', name: 'Adytum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a689', name: 'Aquasin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a690', name: 'Atridol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a691', name: 'Atrolate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a692', name: 'Ardizol', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a693', name: 'Apcom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Karachi Chemical',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a694', name: 'A-Pnamic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a695', name: 'Amic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a696', name: 'Amnic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a697', name: 'Anapen Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a698', name: 'Amadol Extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Harmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a699', name: 'Amidol Extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a700', name: 'Amsipol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a701', name: 'Aridol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a702', name: 'Aspirin Compd', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nawab sons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a703', name: 'Amtalidin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a704', name: 'Advil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a705', name: 'Amadol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Harmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a706', name: 'Amole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a707', name: 'Anapyrin', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Specific',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a708', name: 'Asmacaine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a709', name: 'Ab-clor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a710', name: 'Acef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a711', name: 'Aclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Miracle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a712', name: 'Ag-clor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a713', name: 'Ambiclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a714', name: 'Ambit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pakheim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a715', name: 'Aveclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a716', name: 'Abidox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a717', name: 'Actacef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'kaizen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a718', name: 'Adoxil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a719', name: 'Ag-drox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a720', name: 'Albadrox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a721', name: 'avexil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a722', name: 'Afipime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Agror',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a723', name: 'Aqpine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shawan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a724', name: 'Arpim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a725', name: 'Avepime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a726', name: 'Axepime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a727', name: 'Abifix', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a728', name: 'Afixim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a729', name: 'Ag-fix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a730', name: 'Agrofix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Agror',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a731', name: 'Aksoxime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a732', name: 'Akurate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a733', name: 'Albrocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a734', name: 'Amber', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a735', name: 'Arco-fix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a736', name: 'Avecol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a737', name: 'Aricef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a738', name: 'Actum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a739', name: 'Avesulzone', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a740', name: 'Adwotex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a741', name: 'Afran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gillman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a742', name: 'Albaxim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a743', name: 'Algixim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Epharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a744', name: 'Avetek', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a745', name: 'Awabrod', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a746', name: 'Averom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a747', name: 'Apodox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a748', name: 'Avedoxime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a749', name: 'Avetaz', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a750', name: 'Agrocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Agror',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a751', name: 'Albaxon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a752', name: 'Alexon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a753', name: 'Antrix', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a754', name: 'Arizon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a755', name: 'Armasure', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a756', name: 'Arophin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a757', name: 'Avetron', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a758', name: 'Awatrox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a759', name: 'Al-Oxime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a760', name: 'Apotex', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a761', name: 'Avefro', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a762', name: 'Abirex', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a763', name: 'Ag-Cin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a764', name: 'Al-Zolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a765', name: 'Abidine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a766', name: 'Ada Cef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a767', name: 'Aficef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sayyed',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a768', name: 'Ag-Ceph', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a769', name: 'Aksosef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a770', name: 'Alosef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a771', name: 'Anasef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a772', name: 'Antimic', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a773', name: 'Avadine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pharmacare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a774', name: 'Acenim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a775', name: 'Artiflex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a776', name: 'Artrodar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a777', name: 'Anti-Pain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a778', name: 'Ardi-K', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a779', name: 'Ariflam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a780', name: 'Artinil-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a781', name: 'A-fenac Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Laderly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a782', name: 'Articure', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a783', name: 'Aerotec', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'PharmaFive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a784', name: 'Artisaf', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a785', name: 'Accred', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a786', name: 'Alfafenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alfalah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a787', name: 'Anaren', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Sharex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a788', name: 'Angised 0.5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a789', name: 'Ascard 300mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a790', name: 'Adicos Syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a791', name: 'Acefyl Syrup (respiratory Treatment) 125ml', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a792', name: 'Atenblock', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Everest',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a793', name: 'Atenolol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a794', name: 'Atromin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a795', name: 'Ateno-Heart', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a796', name: 'Atenocard', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediate',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a797', name: 'ATL', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a798', name: 'Atomin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a799', name: 'Aptizid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aptcure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a800', name: 'Ardiphage', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a801', name: 'Azanid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a802', name: 'Allopure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zeb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a803', name: 'Acid Citro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a804', name: 'Acitra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rock PhARMA',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a805', name: 'Albacit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a806', name: 'Alkaseptic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sharex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a807', name: 'Amural', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a808', name: 'Anatrate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediate',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a809', name: 'Aksotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a810', name: 'Amibazol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a811', name: 'Amizole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a812', name: 'Amlanic', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a813', name: 'Amlanic Ds', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a814', name: 'Amoxazol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a815', name: 'Ascotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hassan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a816', name: 'Anizol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a817', name: 'Algetin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a818', name: 'Alenor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a819', name: 'A-GLC', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a820', name: 'Abro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medizan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a821', name: 'Aptahist', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a822', name: 'Alergino', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a823', name: 'Alegocit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a824', name: 'Allerno', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Well & Well',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a825', name: 'Avinol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nawab sons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a826', name: 'Actidil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a827', name: 'Alufa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a828', name: 'Antifocine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nenza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a829', name: 'Antimala', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Irza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a830', name: 'Angipro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Unimark',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a831', name: 'Apiscot', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a832', name: 'ASA', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Don Valley',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a833', name: 'Aspisafe', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a834', name: 'Aspiwan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nawab Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a835', name: 'Atropine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a836', name: 'Artropisole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a837', name: 'Az-Ko', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rasco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a838', name: 'Azinic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Laderly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a839', name: 'Azwin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a840', name: 'Alba', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pakheim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a841', name: 'Albagen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genera',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a842', name: 'Alben', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bryon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a843', name: 'Albendazole Tablet', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a844', name: 'Albendix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neo Medix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a845', name: 'Albendo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Davis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a846', name: 'Albendol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a847', name: 'Albenza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a848', name: 'Alfoz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fozan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a849', name: 'Aliz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Glitz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a850', name: 'Almed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a851', name: 'Alovac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a852', name: 'Agout', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a853', name: 'Amikaran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a854', name: 'Aksozine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a855', name: 'Alce', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Derma Techno',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a856', name: 'Alcit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hizat',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a857', name: 'Alegra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tagma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a858', name: 'Alerid', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a859', name: 'Alerwise', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharma Wise',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a860', name: 'Algezen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Olive Health Care',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a861', name: 'Allergid', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a862', name: 'Allerzin', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Synchro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a863', name: 'Allos', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a864', name: 'Amzine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a865', name: 'Arex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a866', name: 'Arozine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a867', name: 'Askogix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a868', name: 'Astemine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a869', name: 'Allergex', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a870', name: 'Allergon', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a871', name: 'Allergycare', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'CareForHealth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a872', name: 'Allerphene', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a873', name: 'Apiton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Euro Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a874', name: 'Aminogent', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a875', name: 'Abdopain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zeb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a876', name: 'Acnotin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a877', name: 'Anorcid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a878', name: 'Askosaid', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a879', name: 'Aktofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a880', name: 'Antifen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a881', name: 'Asmarax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a882', name: 'Asthacure', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a883', name: 'Asthanil', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a884', name: 'Abrotin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Grays',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a885', name: 'Adin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a886', name: 'Alerd', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zeb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a887', name: 'Alerfree', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a888', name: 'Alersap', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sapient',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a889', name: 'Algac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a890', name: 'Algecare', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Olive Health Care',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a891', name: 'Aloran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a892', name: 'Alten', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medipak',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a893', name: 'Ambozial', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a894', name: 'Axalor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a895', name: 'Atamal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a896', name: 'Artiblax L', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a897', name: 'Anthex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fozan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a898', name: 'Apaurin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a899', name: 'Apolex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a900', name: 'Aptil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pearl',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a901', name: 'Amotac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a902', name: 'Arutox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Progressive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a903', name: 'Akso-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a904', name: 'Arosal-F', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a905', name: 'Acepol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hassan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a906', name: 'Acetofin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a907', name: 'Alfur', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a908', name: 'Azene 20mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Raazee',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a909', name: 'Arzolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a910', name: 'Araxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a911', name: 'Acefen', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a912', name: 'Aclofen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a913', name: 'Afenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a914', name: 'Alwel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a915', name: 'Artocel', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Honig',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a916', name: 'Aclonac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Synchro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a917', name: 'Alfakalium', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alfalah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a918', name: 'Anaran-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sharex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a919', name: 'Andic-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a920', name: 'Arthopot', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a921', name: 'Artecid Plus', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a922', name: 'Aksofenac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a923', name: 'Aleve', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a924', name: 'Amdik', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a925', name: 'Ame-Fenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ameer Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a926', name: 'Amfac', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a927', name: 'Anac', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Rasco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a928', name: 'Araam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a929', name: 'Artecid', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a930', name: 'Arthosure', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a931', name: 'Arthron', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a932', name: 'Artonec', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Biogenics',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a933', name: 'Atcora', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Caylex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a934', name: 'Arth', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a935', name: 'Amofen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ameer Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a936', name: 'Abidacam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Z-jans',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a937', name: 'Armex', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Qintar Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a938', name: 'Abxicam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Innvotek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a939', name: 'Amdoxine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a940', name: 'Actifed P', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GSK Consumer Healthcare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a941', name: 'Angilingual', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a942', name: 'Anginil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a943', name: 'Acetamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Legacy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a944', name: 'Axamol extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a945', name: 'Amphyll', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a946', name: 'Airin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Legacy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a947', name: 'Asalkar', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Davis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a948', name: 'Asthasim', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Simz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a949', name: 'Acefyl', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-a950', name: 'Avomine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
];

// Empty — store adds their own suppliers
export const INITIAL_SUPPLIERS: Supplier[] = [];

// Empty — store adds their own sellers
export const INITIAL_SELLERS: Seller[] = [];

export const INITIAL_PATIENTS: Patient[] = [];
export const INITIAL_PRESCRIPTIONS: Prescription[] = [];
export const INITIAL_EXPENSES: Expense[] = [];

// Empty inventory — filled via AI Delivery Scanner
export function generateInitialInventory(_medicines: Medicine[]): Inventory[] {
  return [];
}

// No sample sales — store starts fresh
export function generateInitialSales(): any[] {
  return [];
}
