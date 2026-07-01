import type { Medicine, Supplier, Seller, Patient, Prescription, Inventory, Expense } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36).substr(-4);

// ============================================================
// PRE-LOADED MEDICINE CATALOG — 1396 medicines (A + B series)
// Only Name, Category, Manufacturer filled.
// Price, Stock, Expiry added by store via AI (delivery scanner, price estimator)
// ============================================================
export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med-1', name: 'Arnil', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Brookes',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-2', name: 'Artifen', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-3', name: 'Advacort Ointment', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-4', name: 'AV-Sartan 10 mg/ 160 mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-5', name: 'Aidra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-6', name: 'Acabel', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Continental Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-7', name: 'Atcam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-8', name: 'Apranax', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-9', name: 'Aproxen DS', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-10', name: 'Axicam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-11', name: 'Adronil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-12', name: 'Aurora', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-13', name: 'Abriva 400mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-14', name: 'Anplag', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-15', name: 'Arixtra 2.5mg Pre filled Syringe 5ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-16', name: 'Anvol', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-17', name: 'Anvol 2.5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-18', name: 'Awzi', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-19', name: 'Amlo-Q', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-20', name: 'Adablizer', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-21', name: 'Acnes Scar Care', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Rohto Mentholatum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-22', name: 'Aqua D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Matrix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-23', name: 'AD Folic 600mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-24', name: 'Adapco Forte Gel 15G', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-25', name: 'Apizyt 120 ml syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Hinucon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-26', name: 'Aquavit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilson\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-27', name: 'Alcuflex 550mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-28', name: 'Amorin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-29', name: 'Actifed-DM', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-30', name: 'Avsar', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-31', name: 'Ampress 10mg Tablet', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-32', name: 'Aminovel 600mg Injection', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Otsuka',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-33', name: 'Atenolol 100mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-34', name: 'Alzilo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-35', name: 'Amgydex Eye Drop 5ml', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Kobec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-36', name: 'Actiflor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-37', name: 'Ampiclox Drop 90mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-38', name: 'Awardin Plus', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Werick',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-39', name: 'Amgy', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Kobec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-40', name: 'Amlocard 10', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-41', name: 'A2A', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilson\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-42', name: 'Amlocard 5', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-43', name: 'Amclav', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-44', name: 'Acetra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-45', name: 'Angiwell', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-46', name: 'Acicon', generic_name: '', brand: '',
    category: 'Gastro', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-47', name: 'AM-Telsan', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-48', name: 'Aminophylline', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-49', name: 'Agolix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hirani\'s Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-50', name: 'Aireez', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-51', name: 'Amisped', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-52', name: 'Asthiven', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Scilife',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-53', name: 'Avsar Plus', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-54', name: 'Advacort 0.1% 10g', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-55', name: 'Amoxil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-56', name: 'Atorva', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-57', name: 'Arynoin-Plus Gel 10g', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Pharma Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-58', name: 'Amico-M Sugar Free', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-59', name: 'Atmos', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-60', name: 'Amity', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-61', name: 'Advance', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-62', name: 'Amak', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hudson Pharma\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-63', name: 'Atem', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Chiesi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-64', name: 'Adapco', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-65', name: 'Avodart', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-66', name: 'All Purpose Nipple Ointment (APNO)', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Nigehban',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-67', name: 'Amodip', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-68', name: 'Amoxi-Clav', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sandoz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-69', name: 'Azocam', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Le Mendoza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-70', name: 'Am-Descol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-71', name: 'Amodip-V', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-72', name: 'Aproxen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-73', name: 'Alfa-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-74', name: 'Abri Flex Adult Pull-up - Extra Large', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-75', name: 'Amodip.', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-76', name: 'Agnar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-77', name: 'Aquazole', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-78', name: 'Altin-Met', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-79', name: 'Aripan', generic_name: '', brand: '',
    category: 'Neurology', sub_category: '', manufacturer: 'Cell Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-80', name: 'Aceclocare', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Titlis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-81', name: 'Acuron', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Brookes',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-82', name: 'Apitent', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sois Life Sciences',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-83', name: 'Avaam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-84', name: 'Alkeris-SR', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-85', name: 'A-Glip', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-86', name: 'Acukat', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-87', name: 'Azineu', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neutro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-88', name: 'Artem Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-89', name: 'Adrance-M', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-90', name: 'Amsart', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-91', name: 'Amis', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rite pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-92', name: 'Adrance', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-93', name: 'Admit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-94', name: 'Aminoleban Liquid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Otsuka',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-95', name: 'Atizor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hirani\'s Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-96', name: 'Alkeris', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-97', name: 'Antial', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-98', name: 'Av-Sartan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-99', name: 'Actrac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Serving Health Pakistan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-100', name: 'Advit-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-101', name: 'Aromek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Galaxy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-102', name: 'Afdol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-103', name: 'Algocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-104', name: 'All-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-105', name: 'Avec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-106', name: 'Azocam-DS', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Le Mendoza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-107', name: 'Amstan', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Scilife',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-108', name: 'Address', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Scotmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-109', name: 'Abriva Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-110', name: 'ARBI', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-111', name: 'ARBI-D', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-112', name: 'Acefyl 60 ml (brown)', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-113', name: 'Azitma', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-114', name: 'Avega', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'hanzala pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-115', name: 'Actrapid HM Penfill', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Novo Nordisk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-116', name: 'Alphacoline', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-117', name: 'Aromasin 25 mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-118', name: 'Ansaid 100mg Tablet', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-119', name: 'Actogin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-120', name: 'Arinac Forte', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-121', name: 'Aripip 10mg', generic_name: '', brand: '',
    category: 'Neurology', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-122', name: 'Adalat LA', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-123', name: 'Arinac Tab', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-124', name: 'Aripip 15mg', generic_name: '', brand: '',
    category: 'Neurology', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-125', name: 'Arimidex 1mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'ICI Pakistan Limited',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-126', name: 'Avelox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-127', name: 'Atarax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-128', name: 'Ascard Plus', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-129', name: 'Alp', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-130', name: 'Amoxil 250 Mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-131', name: 'Alphagan', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Wyeth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-132', name: 'Adoxa 100mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharma Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-133', name: 'Axcin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-134', name: 'Alfa-D 0.5mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-135', name: 'Azomax', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-136', name: 'Artholex Advanced', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Celven Life Sciences',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-137', name: 'Aerokast', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-138', name: 'Advantan Fatty Ointment', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-139', name: 'Advantan Ointment', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-140', name: 'Augmentin  Infant Drops 62.5mg/ml', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-141', name: 'Anafortan Plus', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-142', name: 'Ampress 5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-143', name: 'Acicon 20mg', generic_name: '', brand: '',
    category: 'Gastro', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-144', name: 'Acylex 200mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-145', name: 'Ampiclox Syrup 250mg/ 5ml', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-146', name: 'Ampiclox 250mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-147', name: 'Ampiclox 500mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-148', name: 'Apsin 40mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saffron',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-149', name: 'Acylex 400mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-150', name: 'Abocal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-151', name: 'Acyclovir', generic_name: '', brand: '',
    category: 'Antiviral', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-152', name: 'ACYLEX (Acyclovir) 200mg/5ml 60 ML SUSPENSION', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-153', name: 'Advantan Cream 10g', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-154', name: 'Aerokast 4mg Tab', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-155', name: 'Augmentin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-156', name: 'Aerokast Powder Sachet 4mg', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-157', name: 'AMOXIL FORTE 250mg 90 ML SYP', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-158', name: 'Amplus 500mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-159', name: 'Aerokast 5mg Tab', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-160', name: 'Antolol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-161', name: 'Atenorm', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-162', name: 'Atlin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-163', name: 'Actim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-164', name: 'Amaryl', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-165', name: 'Amaryl M S.R', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-166', name: 'Amaryl-M.S.R', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-167', name: 'Andrex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'OBS',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-168', name: 'Atcomid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-169', name: 'Albizole', generic_name: '', brand: '',
    category: 'Antifungal', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-170', name: 'Acetofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-171', name: 'Ambrogesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-172', name: 'Agile', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-173', name: 'Analar', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-174', name: 'Angiotan H', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-175', name: 'Advant', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-176', name: 'Advantec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-177', name: 'Aprovel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-178', name: 'Adenuric', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G. Fazul Ellahie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-179', name: 'Atconate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-180', name: 'Aldomet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'OBS',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-181', name: 'Azotek', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Saffron',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-182', name: 'Azopt', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-183', name: 'Afoxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-184', name: 'Acireg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-185', name: 'Arysa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-186', name: 'Axesom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-187', name: 'Axid Neo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-188', name: 'Acnesafe', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-189', name: 'Acsolve', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-190', name: 'Amclav Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-191', name: 'Amclav-DS', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-192', name: 'Augmentin DS 312.50mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-193', name: 'Augmentin BD', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-194', name: 'Augmentin BD 1000mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-195', name: 'Amgydex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Kobec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-196', name: 'Aloc', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-197', name: 'Alofex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Derma Techno',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-198', name: 'Atiza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-199', name: 'Avil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-200', name: 'Amdaquin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-201', name: 'A-Fantrine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-202', name: 'Artem', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-203', name: 'Artemex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-204', name: 'Arteza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-205', name: 'A-Fantrine Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-206', name: 'A-Fantrine BD', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-207', name: 'Arceva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-208', name: 'Arceva Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-209', name: 'Artelum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-210', name: 'Artem Plus 60ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-211', name: 'Artem DS Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-212', name: 'Artemex L Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-213', name: 'Artheget', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-214', name: 'Artheget-DS', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-215', name: 'Artedoxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-216', name: 'Artesul', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-217', name: 'Artepip', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-218', name: 'Avanep', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-219', name: 'Athofix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zaka Healthcare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-220', name: 'Azibect', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bryon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-221', name: 'Azicure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-222', name: 'Azilis', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Titlis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-223', name: 'Azocin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-224', name: 'Azogil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Glitz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-225', name: 'Acetin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-226', name: 'Asset', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Crystolite Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-227', name: 'Acne-Lene', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-228', name: 'Adapco cream', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-229', name: 'Adapco Forte Gel', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-230', name: 'Amikacin Inj', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-231', name: 'Amikacin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-232', name: 'Amikin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-233', name: 'Amisul', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ophth Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-234', name: 'Amkay', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-235', name: 'Arix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tabletros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-236', name: 'Arynoin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-237', name: 'Atractin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-238', name: 'Asilix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-239', name: 'Atcoflox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-240', name: 'Allerwood', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-241', name: 'Arlufa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-242', name: 'Artecxin Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-243', name: 'Artecxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-244', name: 'Artelum Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-245', name: 'Acizol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Leo-Zam Zam',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-246', name: 'Abnil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-247', name: 'Actrapid HM Vial', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Novo Nordisk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-248', name: 'Apidra', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-249', name: 'Amper', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexpharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-250', name: 'Amygra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tabroos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-251', name: 'Aldactone', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-252', name: 'Aldactone-A', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-253', name: 'Acylex 5%', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-254', name: 'Angiwell - XR 500 mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'OBS',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-255', name: 'Acdermin Gel', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-256', name: 'Aerocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Raazee',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-257', name: 'Abzid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-258', name: 'Abex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-259', name: 'Aczon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-260', name: 'Amizone', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-261', name: 'Amtraxa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-262', name: 'Aventriax', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-263', name: 'AD Folic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-264', name: 'Acecol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-265', name: 'Acelish', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-266', name: 'Acelo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Maple',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-267', name: 'Acemed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-268', name: 'Acenac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G. Fazul Ellahie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-269', name: 'Airtal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-270', name: 'Airtal ER', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-271', name: 'Antiflam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-272', name: 'Artimov-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-273', name: 'Aaram', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-274', name: 'Arsofin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-275', name: 'Artho', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-276', name: 'Annuva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-277', name: 'Acefyl Cough', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-278', name: 'Ascard', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-279', name: 'Atarax 10mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-280', name: 'Arinac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-281', name: 'Arrange Product', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dawaai',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-282', name: 'Amoxil Drops', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-283', name: 'Acefyl wet Cough 60 ml -125', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-284', name: 'Algaphan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-285', name: 'Alkacitron', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-286', name: 'Artedoxin-P', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-287', name: 'Aria', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-288', name: 'Asfen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Remington',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-289', name: 'Asperfin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Davis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-290', name: 'Asthotifen', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-291', name: 'Acetopril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-292', name: 'Aldactazide', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-293', name: 'Anamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-294', name: 'Avorek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-295', name: 'Artilide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-296', name: 'Anapaz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-297', name: 'Aslow-81', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-298', name: 'Angised', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-299', name: 'Acefyl (Wet Cough)', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-300', name: 'Amplus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-301', name: 'Ardfenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-302', name: 'Ardi', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-303', name: 'Arthonil', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-304', name: 'Axflam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-305', name: 'Axifen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-306', name: 'Arcox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'MAQ',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-307', name: 'Atcopram 10mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-308', name: 'Adaxit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-309', name: 'Acti-joint', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Acti-Med Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-310', name: 'Arthicare', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-311', name: 'Arthroflex Max', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-312', name: 'Aksofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-313', name: 'Ambrofen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-314', name: 'Artijesic', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Medisearch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-315', name: 'Arufen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Progressive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-316', name: 'Azofin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Al Kemy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-317', name: 'Ariva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-318', name: 'Aponip', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Inno Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-319', name: 'Artex', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-320', name: 'Articam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-321', name: 'Al-Napro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-322', name: 'Alidase', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Olive Health Care',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-323', name: 'Anaprox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-324', name: 'Aprogesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-325', name: 'Aprolex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-326', name: 'Arthrox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-327', name: 'Artic', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Amarant',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-328', name: 'Athroxen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Don Valley',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-329', name: 'Amsolide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-330', name: 'Analid', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-331', name: 'Aksocam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-332', name: 'Anarom', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Caylex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-333', name: 'Arcam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-334', name: 'Albocam', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-335', name: 'Antixin', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-336', name: 'Afloxan', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'PCW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-337', name: 'ACT-HIB', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-338', name: 'Agrippal S1', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-339', name: 'Amvax-B', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Chiron Biocine-Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-340', name: 'Avaxim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-341', name: 'Azafrine 50 mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Al Habib',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-342', name: 'Amtas', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-343', name: 'Albumin Human 100ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-344', name: 'Albumin Human 50ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-345', name: 'Airflo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-346', name: 'Axal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-347', name: 'Avor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PCW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-348', name: 'Accutane', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Aims Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-349', name: 'Acnewin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-350', name: 'Arbev', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-351', name: 'Alogel Soft Gel capsules', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-352', name: 'Ambac 0.75mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-353', name: 'Ambac 1.5 gm', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-354', name: 'Actifed-P Cold', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-355', name: 'Analphene', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-356', name: 'Analin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-357', name: 'Ashtec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-358', name: 'Astadol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asta RL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-359', name: 'Atopalm Moisturizing Body Wash 300ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Others',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-360', name: 'Angiocard SR', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biogenics',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-361', name: 'Amparcet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aims Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-362', name: 'Axamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-363', name: 'Amole Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-364', name: 'Apecirin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alfalah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-365', name: 'Ascamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Eros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-366', name: 'Aspirin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-367', name: 'Amphiline', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-368', name: 'Asmolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Irza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-369', name: 'Aeromax', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-370', name: 'Airex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-371', name: 'Airvent', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-372', name: 'Albokast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-373', name: 'Alerkast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medifine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-374', name: 'Allerkast', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-375', name: 'Alukast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-376', name: 'Amacure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-377', name: 'Asfree', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-378', name: 'Asmakast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-379', name: 'Asmax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-380', name: 'Astel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-381', name: 'Awakast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-382', name: 'Aerolin', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-383', name: 'Astamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-384', name: 'Asthamol', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Epoch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-385', name: 'Asmanyl', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-386', name: 'Asthalin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Eros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-387', name: 'Adipen', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-388', name: 'Anifed Tab Retard', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tread Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-389', name: 'Adalat CC Tab', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-390', name: 'Alevia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-391', name: 'Adora Tablet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dyson R L',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-392', name: 'Alprazolam 0.5mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pacific Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-393', name: 'Asunra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-394', name: 'Always Diamond Ultra Thin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Always',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-395', name: 'Actemra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roche',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-396', name: 'Astaxan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'reign',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-397', name: 'AfterBiotic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-398', name: 'Acnot', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-399', name: 'Adriblastina', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-400', name: 'Artelac Nighttime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bausch + Lomb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-401', name: 'Artelac Advanced', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bausch + Lomb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-402', name: 'Antine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-403', name: 'Avastin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Roche',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-404', name: 'AZM', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-405', name: 'Adalat Retard', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-406', name: 'Alcaine', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Alcon Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-407', name: 'Ativan', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wyeth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-408', name: 'Azolam 0.5mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Martin Dow Marker',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-409', name: 'AD3 Supreme Vitamin D3', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sunplus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-410', name: 'Arthrotec', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-411', name: 'Amax Oral', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Matrix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-412', name: 'Avamys', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-413', name: 'Atopalm Moisturizing Body Lotion', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atopalm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-414', name: 'Avsar 80mg/5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-415', name: 'Amoxi- Clav', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-416', name: 'AMOXIL Forte 250 MG/5ML', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-417', name: 'Ativan 2mg', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wyeth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-418', name: 'Analgesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-419', name: 'Arcalion', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Servier',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-420', name: 'Aksopressor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-421', name: 'Atelor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-422', name: 'ATN', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Flow Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-423', name: 'Atril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-424', name: 'Amarit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Reko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-425', name: 'Amarit Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Reko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-426', name: 'Aknal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akhai',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-427', name: 'Acugesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AL-Hameed',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-428', name: 'Adolan Sr', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-429', name: 'Adolan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-430', name: 'Abocain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-431', name: 'Anacaine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-432', name: 'Abaglin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-433', name: 'Abapen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-434', name: 'Aropen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-435', name: 'Albotram', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-436', name: 'Abalin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-437', name: 'Amtec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-438', name: 'Apimate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'TG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-439', name: 'Awapram', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-440', name: 'Acneklin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Ipharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-441', name: 'Acnemycin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-442', name: 'Atramed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-443', name: 'Atrelax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-444', name: 'Acetor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neo Medix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-445', name: 'Angesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-446', name: 'Arcozid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-447', name: 'Arilax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-448', name: 'Angiotan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Efroze',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-449', name: 'Amlortan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-450', name: 'Atasart', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Hansel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-451', name: 'AHT', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-452', name: 'AHT DIU', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-453', name: 'Aceartin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-454', name: 'Angilock', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Venus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-455', name: 'Anhibit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-456', name: 'Anhibit Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-457', name: 'Artazide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-458', name: 'Adronate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-459', name: 'Albonate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-460', name: 'Alendrate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-461', name: 'Alendroflex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-462', name: 'Alendroflex D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-463', name: 'Aminomux', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Segionior',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-464', name: 'Aredia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-465', name: 'Actonel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-466', name: 'Azebone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-467', name: 'Aclasta', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-468', name: 'Asterotide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aster',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-469', name: 'Aldopa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Irza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-470', name: 'Azopik', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-471', name: 'Azores', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-472', name: 'Azorox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Caylex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-473', name: 'Azotag', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-474', name: 'Azotine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-475', name: 'Azour', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mercy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-476', name: 'Azowin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-477', name: 'Azoxin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Flow Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-478', name: 'Azrocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Obasons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-479', name: 'Azrowin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-480', name: 'Aztrix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-481', name: 'Azure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-482', name: 'Azza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-483', name: 'Alercid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-484', name: 'Amiclar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-485', name: 'Apro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-486', name: 'Apticlar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-487', name: 'Arithro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-488', name: 'Arket', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Inno Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-489', name: 'Awaclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-490', name: 'Anthracin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-491', name: 'Aropotin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gene-Tech',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-492', name: 'Acifre', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-493', name: 'Aciloc', generic_name: '', brand: '',
    category: 'Gastro', sub_category: '', manufacturer: 'Medipak',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-494', name: 'Actif', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Webros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-495', name: 'Albomep', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-496', name: 'Anvil Off', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Inno Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-497', name: 'Artek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-498', name: 'Avinza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-499', name: 'Awa-Block', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-500', name: 'Aksotran Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-501', name: 'Albrotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-502', name: 'Amtril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-503', name: 'Amtril Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-504', name: 'Atroxylate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-505', name: 'Act-On', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Qintar Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-506', name: 'Al-Pridone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-507', name: 'Almedon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-508', name: 'Ambrilium', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-509', name: 'Appdom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-510', name: 'Ardilium', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-511', name: 'Acneclin', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Medisearch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-512', name: 'Austaclin-T', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-513', name: 'Amo-Clav', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-514', name: 'Amtran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gaba',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-515', name: 'Atrotil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-516', name: 'Avifix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Radium',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-517', name: 'Amoxilite Plus', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-518', name: 'Augmiclave', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-519', name: 'Aloret', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-520', name: 'Aerius', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Dermagen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-521', name: 'Adine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-522', name: 'Afex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaheen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-523', name: 'Alerfex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-524', name: 'Allerfedin', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Healthtek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-525', name: 'Allergia', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-526', name: 'Allergofex', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Leads Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-527', name: 'Alofast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-528', name: 'Alzera', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-529', name: 'Aspen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zephyr Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-530', name: 'Axodine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Grays',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-531', name: 'Atoxan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-532', name: 'Afrovil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-533', name: 'Alergifen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neutro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-534', name: 'Amrovil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-535', name: 'Ann-Vil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Venus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-536', name: 'Avedex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Murfy Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-537', name: 'Avilon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Harmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-538', name: 'Amoquine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Progressive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-539', name: 'Antimal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-540', name: 'Armizol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-541', name: 'Arteblax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-542', name: 'Arteg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-543', name: 'Artemax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-544', name: 'Artimet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-545', name: 'Artinex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-546', name: 'Artiwin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-547', name: 'A-Mal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-548', name: 'Akilum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Glitz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-549', name: 'Alar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-550', name: 'Altamal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-551', name: 'Alumax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-552', name: 'Amalar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-553', name: 'Antamol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-554', name: 'Antimal Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-555', name: 'Armizol Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-556', name: 'Arteblax L', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-557', name: 'Artecap', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ottoman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-558', name: 'Artedan Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-559', name: 'Artefrost', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hamaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-560', name: 'Artemax Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-561', name: 'Artemax Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-562', name: 'Artemef', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-563', name: 'Artemef Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-564', name: 'Artemet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-565', name: 'Artemex L Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-566', name: 'Artemose Extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-567', name: 'Artemose Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-568', name: 'Artemose', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-569', name: 'Artepearl', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pearl',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-570', name: 'Arther Forte', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Focus & Rulz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-571', name: 'Arther', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Focus & Rulz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-572', name: 'Arther Ds', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Focus & Rulz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-573', name: 'Arti', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-574', name: 'Arti Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-575', name: 'Arti Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-576', name: 'Artequine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-577', name: 'Acasia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexpharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-578', name: 'Acim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-579', name: 'Akzith', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-580', name: 'Albocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-581', name: 'Alide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-582', name: 'Aptimac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-583', name: 'Austa-Z', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-584', name: 'Axalina', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-585', name: 'Azal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jaens',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-586', name: 'Azaltic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-587', name: 'Azelide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Regent',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-588', name: 'Azibac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mcolson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-589', name: 'Azicap', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-590', name: 'Azidose', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaheen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-591', name: 'Azigood', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Goodman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-592', name: 'Azilite', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Webros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-593', name: 'Azimik', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Biocare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-594', name: 'Azimycin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-595', name: 'Aziotic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Everest',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-596', name: 'Azirol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Xemberg',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-597', name: 'Azirom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-598', name: 'Aziromycin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nawab Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-599', name: 'Azisia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-600', name: 'Azit', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Raazee',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-601', name: 'Azitab', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-602', name: 'Azitek', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-603', name: 'Azitral', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-604', name: 'Azixun', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-605', name: 'Azizen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medizan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-606', name: 'Azizox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-607', name: 'Azo', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ethical Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-608', name: 'Azobit', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-609', name: 'Azobrain', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'ACE',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-610', name: 'Azocure', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-611', name: 'Azoheim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pakheim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-612', name: 'Azolib', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-613', name: 'Azom', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bio Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-614', name: 'Azomexin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-615', name: 'Azomin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-616', name: 'Azomycin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-617', name: 'Acisor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-618', name: 'Acitrelex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-619', name: 'Acne Pearl Tropical', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Pearl',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-620', name: 'Aroleen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-621', name: 'Adefo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-622', name: 'Adeowin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-623', name: 'Adgen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gene-Tech',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-624', name: 'Adrowin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-625', name: 'Aika', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-626', name: 'Amicin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Star',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-627', name: 'Amifate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Caraway',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-628', name: 'Amikamed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ACE',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-629', name: 'Amikaneu', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neutro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-630', name: 'Amikarex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-631', name: 'Amikaye', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-632', name: 'Aminocin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-633', name: 'Amiwise', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-634', name: 'Amizin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-635', name: 'Amkeen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Drugs Inn',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-636', name: 'Anfotericina FADA', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medinet',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-637', name: 'Alergo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-638', name: 'Allermine', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-639', name: 'Augmentin Inj 1.2g 1Vial', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-640', name: 'Anferon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-641', name: 'Accure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dermagen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-642', name: 'Acno', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-643', name: 'Acnoren', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-644', name: 'Aknefin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-645', name: 'Atcon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wisdom',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-646', name: 'Auspogen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-647', name: 'A-Flox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Laderly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-648', name: 'Alfumet', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-649', name: 'Anaf', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Vega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-650', name: 'Ansaid', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-651', name: 'Ambrodic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-652', name: 'Amfic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-653', name: 'Asmofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-654', name: 'Aculac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-655', name: 'Al-Culose', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-656', name: 'Alogen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-657', name: 'Accion', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-658', name: 'Aksoton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-659', name: 'Alberta', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tagma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-660', name: 'Allest', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-661', name: 'Anso', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-662', name: 'Anzole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shawan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-663', name: 'Arcozol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-664', name: 'Aksolox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-665', name: 'Alboflox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-666', name: 'Aligant', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-667', name: 'Alixin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-668', name: 'Alovic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-669', name: 'Anlev', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Crystolite Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-670', name: 'Anton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-671', name: 'Awarax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-672', name: 'Axolox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Qintar Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-673', name: 'Alfalor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wisdom',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-674', name: 'Allorat', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-675', name: 'Alor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alina',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-676', name: 'Armer', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Goodman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-677', name: 'Androcur', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-678', name: 'Abdol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sapient',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-679', name: 'Acezole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'TG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-680', name: 'Alpazol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-681', name: 'Amop', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-682', name: 'Anmol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roryan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-683', name: 'Anzatax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-684', name: 'Actrapid Penfill Cartridges', generic_name: '', brand: '',
    category: 'Diabetes', sub_category: '', manufacturer: 'Novo Nordisk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-685', name: 'Acelar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'SiTech',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-686', name: 'Aksopril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-687', name: 'Accupril', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-688', name: 'Adytum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-689', name: 'Aquasin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-690', name: 'Atridol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-691', name: 'Atrolate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-692', name: 'Ardizol', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-693', name: 'Apcom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Karachi Chemical',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-694', name: 'A-Pnamic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-695', name: 'Amic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-696', name: 'Amnic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-697', name: 'Anapen Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-698', name: 'Amadol Extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Harmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-699', name: 'Amidol Extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-700', name: 'Amsipol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-701', name: 'Aridol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-702', name: 'Aspirin Compd', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nawab sons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-703', name: 'Amtalidin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-704', name: 'Advil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-705', name: 'Amadol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Harmann',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-706', name: 'Amole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Libra',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-707', name: 'Anapyrin', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Specific',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-708', name: 'Asmacaine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'E-Lite',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-709', name: 'Ab-clor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-710', name: 'Acef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-711', name: 'Aclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Miracle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-712', name: 'Ag-clor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-713', name: 'Ambiclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-714', name: 'Ambit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pakheim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-715', name: 'Aveclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-716', name: 'Abidox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-717', name: 'Actacef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'kaizen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-718', name: 'Adoxil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-719', name: 'Ag-drox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-720', name: 'Albadrox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-721', name: 'avexil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-722', name: 'Afipime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Agror',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-723', name: 'Aqpine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shawan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-724', name: 'Arpim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-725', name: 'Avepime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-726', name: 'Axepime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'EG Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-727', name: 'Abifix', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-728', name: 'Afixim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-729', name: 'Ag-fix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-730', name: 'Agrofix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Agror',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-731', name: 'Aksoxime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-732', name: 'Akurate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-733', name: 'Albrocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-734', name: 'Amber', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-735', name: 'Arco-fix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-736', name: 'Avecol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-737', name: 'Aricef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-738', name: 'Actum', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-739', name: 'Avesulzone', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-740', name: 'Adwotex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-741', name: 'Afran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gillman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-742', name: 'Albaxim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-743', name: 'Algixim', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Epharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-744', name: 'Avetek', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-745', name: 'Awabrod', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-746', name: 'Averom', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-747', name: 'Apodox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-748', name: 'Avedoxime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-749', name: 'Avetaz', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-750', name: 'Agrocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Agror',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-751', name: 'Albaxon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-752', name: 'Alexon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-753', name: 'Antrix', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-754', name: 'Arizon', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-755', name: 'Armasure', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-756', name: 'Arophin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-757', name: 'Avetron', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-758', name: 'Awatrox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-759', name: 'Al-Oxime', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-760', name: 'Apotex', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-761', name: 'Avefro', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-762', name: 'Abirex', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-763', name: 'Ag-Cin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-764', name: 'Al-Zolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macquins',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-765', name: 'Abidine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-766', name: 'Ada Cef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-767', name: 'Aficef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sayyed',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-768', name: 'Ag-Ceph', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-769', name: 'Aksosef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-770', name: 'Alosef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Aventek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-771', name: 'Anasef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-772', name: 'Antimic', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-773', name: 'Avadine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Pharmacare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-774', name: 'Acenim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-775', name: 'Artiflex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-776', name: 'Artrodar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-777', name: 'Anti-Pain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-778', name: 'Ardi-K', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-779', name: 'Ariflam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-780', name: 'Artinil-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-781', name: 'A-fenac Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Laderly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-782', name: 'Articure', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-783', name: 'Aerotec', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'PharmaFive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-784', name: 'Artisaf', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-785', name: 'Accred', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-786', name: 'Alfafenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alfalah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-787', name: 'Anaren', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Sharex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-788', name: 'Angised 0.5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-789', name: 'Ascard 300mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-790', name: 'Adicos Syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-791', name: 'Acefyl Syrup (respiratory Treatment) 125ml', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-792', name: 'Atenblock', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Everest',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-793', name: 'Atenolol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-794', name: 'Atromin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-795', name: 'Ateno-Heart', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-796', name: 'Atenocard', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediate',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-797', name: 'ATL', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-798', name: 'Atomin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-799', name: 'Aptizid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aptcure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-800', name: 'Ardiphage', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-801', name: 'Azanid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Usawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-802', name: 'Allopure', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zeb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-803', name: 'Acid Citro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-804', name: 'Acitra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rock PhARMA',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-805', name: 'Albacit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-806', name: 'Alkaseptic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sharex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-807', name: 'Amural', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jawa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-808', name: 'Anatrate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediate',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-809', name: 'Aksotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-810', name: 'Amibazol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-811', name: 'Amizole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-812', name: 'Amlanic', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-813', name: 'Amlanic Ds', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-814', name: 'Amoxazol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-815', name: 'Ascotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hassan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-816', name: 'Anizol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-817', name: 'Algetin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-818', name: 'Alenor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-819', name: 'A-GLC', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-820', name: 'Abro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medizan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-821', name: 'Aptahist', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'L A Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-822', name: 'Alergino', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-823', name: 'Alegocit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-824', name: 'Allerno', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Well & Well',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-825', name: 'Avinol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nawab sons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-826', name: 'Actidil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-827', name: 'Alufa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-828', name: 'Antifocine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nenza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-829', name: 'Antimala', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Irza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-830', name: 'Angipro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Unimark',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-831', name: 'Apiscot', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-832', name: 'ASA', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Don Valley',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-833', name: 'Aspisafe', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-834', name: 'Aspiwan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nawab Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-835', name: 'Atropine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-836', name: 'Artropisole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-837', name: 'Az-Ko', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rasco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-838', name: 'Azinic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Laderly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-839', name: 'Azwin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jinnah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-840', name: 'Alba', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pakheim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-841', name: 'Albagen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genera',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-842', name: 'Alben', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bryon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-843', name: 'Albendazole Tablet', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-844', name: 'Albendix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neo Medix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-845', name: 'Albendo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Davis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-846', name: 'Albendol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-847', name: 'Albenza', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Paramount',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-848', name: 'Alfoz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fozan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-849', name: 'Aliz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Glitz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-850', name: 'Almed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-851', name: 'Alovac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-852', name: 'Agout', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-853', name: 'Amikaran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-854', name: 'Aksozine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-855', name: 'Alce', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Derma Techno',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-856', name: 'Alcit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hizat',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-857', name: 'Alegra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tagma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-858', name: 'Alerid', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-859', name: 'Alerwise', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharma Wise',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-860', name: 'Algezen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Olive Health Care',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-861', name: 'Allergid', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-862', name: 'Allerzin', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Synchro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-863', name: 'Allos', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-864', name: 'Amzine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-865', name: 'Arex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-866', name: 'Arozine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-867', name: 'Askogix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-868', name: 'Astemine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-869', name: 'Allergex', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-870', name: 'Allergon', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-871', name: 'Allergycare', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'CareForHealth',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-872', name: 'Allerphene', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-873', name: 'Apiton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Euro Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-874', name: 'Aminogent', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-875', name: 'Abdopain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zeb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-876', name: 'Acnotin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-877', name: 'Anorcid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Adamjee Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-878', name: 'Askosaid', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-879', name: 'Aktofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-880', name: 'Antifen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-881', name: 'Asmarax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-882', name: 'Asthacure', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-883', name: 'Asthanil', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-884', name: 'Abrotin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Grays',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-885', name: 'Adin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-886', name: 'Alerd', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zeb',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-887', name: 'Alerfree', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-888', name: 'Alersap', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sapient',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-889', name: 'Algac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-890', name: 'Algecare', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Olive Health Care',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-891', name: 'Aloran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-892', name: 'Alten', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medipak',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-893', name: 'Ambozial', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-894', name: 'Axalor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-895', name: 'Atamal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-896', name: 'Artiblax L', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-897', name: 'Anthex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fozan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-898', name: 'Apaurin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-899', name: 'Apolex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-900', name: 'Aptil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pearl',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-901', name: 'Amotac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-902', name: 'Arutox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Progressive',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-903', name: 'Akso-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-904', name: 'Arosal-F', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-905', name: 'Acepol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hassan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-906', name: 'Acetofin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Epla',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-907', name: 'Alfur', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Albro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-908', name: 'Azene 20mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Raazee',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-909', name: 'Arzolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-910', name: 'Araxin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-911', name: 'Acefen', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-912', name: 'Aclofen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-913', name: 'Afenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-914', name: 'Alwel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-915', name: 'Artocel', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Honig',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-916', name: 'Aclonac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Synchro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-917', name: 'Alfakalium', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alfalah Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-918', name: 'Anaran-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sharex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-919', name: 'Andic-K', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-920', name: 'Arthopot', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-921', name: 'Artecid Plus', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-922', name: 'Aksofenac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-923', name: 'Aleve', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Aries',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-924', name: 'Amdik', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Amros',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-925', name: 'Ame-Fenac', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ameer Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-926', name: 'Amfac', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-927', name: 'Anac', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Rasco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-928', name: 'Araam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-929', name: 'Artecid', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-930', name: 'Arthosure', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-931', name: 'Arthron', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Icon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-932', name: 'Artonec', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Biogenics',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-933', name: 'Atcora', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Caylex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-934', name: 'Arth', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-935', name: 'Amofen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ameer Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-936', name: 'Abidacam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Z-jans',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-937', name: 'Armex', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Qintar Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-938', name: 'Abxicam', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Innvotek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-939', name: 'Amdoxine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Amson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-940', name: 'Actifed P', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GSK Consumer Healthcare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-941', name: 'Angilingual', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-942', name: 'Anginil', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-943', name: 'Acetamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Legacy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-944', name: 'Axamol extra', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Axis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-945', name: 'Amphyll', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-946', name: 'Airin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Legacy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-947', name: 'Asalkar', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Davis Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-948', name: 'Asthasim', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Simz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-949', name: 'Acefyl', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-950', name: 'Avomine', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-951', name: 'Becefol', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-952', name: 'Biflor', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-953', name: 'Boncal Plus', generic_name: '', brand: '',
    category: 'Vitamins', sub_category: '', manufacturer: 'Sigma Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-954', name: 'Betnovate N Ointment', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-955', name: 'Bevidox', generic_name: '', brand: '',
    category: 'Vitamins', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-956', name: 'Betnovate N 60ml', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-957', name: 'Bosmon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-958', name: 'Bon-One', generic_name: '', brand: '',
    category: 'Vitamins', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-959', name: 'Blephamide Sop Opthalmic Ointment', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-960', name: 'Betnesol', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-961', name: 'Blephamide Liquid', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-962', name: 'Bonnisan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-963', name: 'Blink Fresh', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sante',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-964', name: 'Busron 5mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G.',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-965', name: 'Betasalic Lotion', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-966', name: 'Betnelan 0.5mg', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-967', name: 'Betnovate Lotion 60ml', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-968', name: 'Blokium', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-969', name: 'Blokium DIU', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Highnoon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-970', name: 'Byscard', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-971', name: 'Baycuten N', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-972', name: 'Britanyl', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-973', name: 'Barilol 5mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-974', name: 'BEASY 10mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-975', name: 'Beasy 4MG', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-976', name: 'Beasy 5MG', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-977', name: 'Biscot', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-978', name: 'Betaloc Zok', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-979', name: 'Bapen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genetics Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-980', name: 'breglin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Brookes',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-981', name: 'Baxamin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-982', name: 'Bepsar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-983', name: 'Bepsar Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-984', name: 'Blaze Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-985', name: 'Baritec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-986', name: 'Bionic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G. Fazul Ellahie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-987', name: 'Bonviva', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roche',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-988', name: 'Bactizith', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-989', name: 'Blephamide Oint', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-990', name: 'Blephapred Oint', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sante',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-991', name: 'Blephamide Drop', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-992', name: 'Benclin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sante',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-993', name: 'Beltapro', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tabroos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-994', name: 'Bracin-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-995', name: 'Bromycin-D', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Innvotek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-996', name: 'Bestec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-997', name: 'Basoquin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-998', name: 'Barinep', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-999', name: 'Bakacin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1000', name: 'Baydal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1001', name: 'Buscopan Plus', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Merck',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1002', name: 'B-Lact', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Brookes',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1003', name: 'Bexus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1004', name: 'Brodin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Werick',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1005', name: 'Brotin', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Shaigan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1006', name: 'Basagine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1007', name: 'Butrin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genetics Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1008', name: 'Bismol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1009', name: 'Baxim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1010', name: 'Bestrix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1011', name: 'Bestrix I.V', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Asian Continental',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1012', name: 'Bacticlor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hirani\'s Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1013', name: 'Betamet', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1014', name: 'Betoptic-S Eye Drop 0.25% 5 ml', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Alcon Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1015', name: 'Berica', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'S.J. & G. Fazul Ellahie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1016', name: 'Bludol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1017', name: 'Brufen', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1018', name: 'Betadex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'kaizen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1019', name: 'Boshcam-B', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1020', name: 'Brexin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Chiesi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1021', name: 'Benprost 20mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1022', name: 'Bepra 10mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CCL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1023', name: 'Buzon 4mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1024', name: 'Bynevol 2.5mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1025', name: 'Bifomyk', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1026', name: 'Betaderm-NM 10gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1027', name: 'Bactamox 1.5gm', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1028', name: 'Bactamox 3gm Plus inj', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1029', name: 'Bactamox 0.75mg Plus inj', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1030', name: 'Btrol 250mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1031', name: 'Btrol 500mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1032', name: 'Bronochol syrup 120ml', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ferozsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1033', name: 'Bekson Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1034', name: 'Biocobal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1035', name: 'Bambec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1036', name: 'Blotim 0.5%', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Remington',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1037', name: 'Bisleri', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1038', name: 'B.Braun Cannula With Stopper 22G', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'B.Braun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1039', name: 'Bofalgan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1040', name: 'Bozpah', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1041', name: 'Bactocan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Maxitech Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1042', name: 'Bamtel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1043', name: 'Btno', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1044', name: 'Bamifix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Chiesi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1045', name: 'Bronkeez', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1046', name: 'Brethin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Platinum',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1047', name: 'Bremax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1048', name: 'Bynevol 5mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1049', name: 'Bezel 500 mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saffron',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1050', name: 'Bisleri 60ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1051', name: 'Bispa', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1052', name: 'Betanorm', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Werick',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1053', name: 'Barilol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1054', name: 'Brimson', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hudson Pharma\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1055', name: 'Brimson Plus', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hudson Pharma\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1056', name: 'Betabar Ophthalmic Solution', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1057', name: 'Bold', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1058', name: 'BTig', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1059', name: 'Brivera', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Helix Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1060', name: 'Basil Plus Multivitamin & Mineral Supplements Tablets 3 x 10\'s Pack', generic_name: '', brand: '',
    category: 'Vitamins', sub_category: '', manufacturer: 'Perfect Pharma Pvt Ltd',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1061', name: 'Bilagol - L', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1062', name: 'Briax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'AGP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1063', name: 'Beeko Sterile Neubilizer', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hudson Pharma\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1064', name: 'Baritec-A', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1065', name: 'Benzodep', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zaka Healthcare',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1066', name: 'Barlev', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1067', name: 'Bonjigar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Herbion',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1068', name: 'Betaderm N Cream 15gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1069', name: 'Betaderm Ointment 15gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1070', name: 'Betaderm N Ointment 15gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1071', name: 'Betaderm Cream 15gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1072', name: 'Betagenic Cream', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1073', name: 'Betnesol Eye Ointment 5gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1074', name: 'Britanyl Syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1075', name: 'Bronkal Syrup 2mg / 60ml', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1076', name: 'Bronkal Respiratory Sol 5mg/ Ml', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1077', name: 'Betnovate Ointment 20 gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1078', name: 'Betnovate -N Cream 20 gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1079', name: 'Biguanil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Popular',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1080', name: 'Blephapred Drop', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Sante',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1081', name: 'Betadrop-N', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Remington',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1082', name: 'Betnesol-N', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1083', name: 'Belair', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1084', name: 'Bronchilate Syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ray Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1085', name: 'Beflam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1086', name: 'Bludol Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stand Pharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1087', name: 'Brufen 120ml', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1088', name: 'Brufen DS 200mg 90ml', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1089', name: 'Betasalic Oint 15gm', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1090', name: 'Betnovate', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1091', name: 'Betagenic Ointment 0.05/0.1%', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1092', name: 'Barilol Tab 2.5mg 14\'s', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1093', name: 'Babynol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1094', name: 'Blisscal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bliss',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1095', name: 'Bronex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1096', name: 'Blotnil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Belle Vie',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1097', name: 'Bronchilate 120ml Syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ray Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1098', name: 'Bepanthol Body Lotion 200ml', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1099', name: 'Biolan Gel', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1100', name: 'Bepanthen Protective Baby Ointment', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1101', name: 'Biovit-M', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharma Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1102', name: 'Boostaid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Better Health Company',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1103', name: 'B-Complex 50', generic_name: '', brand: '',
    category: 'Vitamins', sub_category: '', manufacturer: 'The Vitamin Company',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1104', name: 'Bonedol 0.5mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1105', name: 'Bambec 20mg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1106', name: 'Bekson 50MCG Inhaler', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1107', name: 'Bepanthen Plus 30g Cream', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1108', name: 'Betaderm Lotion', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1109', name: 'Brevoxyl 40g', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1110', name: 'BROMALEX', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Indus Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1111', name: 'Bessfam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'High-Q',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1112', name: 'Beta Block', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'PPP',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1113', name: 'Betanol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1114', name: 'Blockonol', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1115', name: 'Byetta', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Eli Lilly',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1116', name: 'Bamaryl', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Orta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1117', name: 'Bnor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1118', name: 'Buper', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1119', name: 'Bupicain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'LCPW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1120', name: 'Betagan', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1121', name: 'Batin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaheen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1122', name: 'Biogaba', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1123', name: 'Branon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Caraway',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1124', name: 'Blin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Linta',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1125', name: 'Brainamax', generic_name: '', brand: '',
    category: 'Vitamins', sub_category: '', manufacturer: 'Friends',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1126', name: 'Butacon', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1127', name: 'Brumixol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Angelini',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1128', name: 'Begesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1129', name: 'Baclin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'MAQ',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1130', name: 'Baclorax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1131', name: 'Baflex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1132', name: 'Blopress', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hilton',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1133', name: 'Blaze', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1134', name: 'Bismax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Delux',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1135', name: 'Bonafide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1136', name: 'Bonate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilshire',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1137', name: 'Bonemed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1138', name: 'Bonfit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1139', name: 'Bongard', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1140', name: 'Bonpart', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Barrett',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1141', name: 'Bostrong', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1142', name: 'Bondronat', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roche',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1143', name: 'Bonvir', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1144', name: 'Bone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1145', name: 'Butyn', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Figs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1146', name: 'Biozit', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Leama Chemi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1147', name: 'Biozith', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1148', name: 'Bericin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1149', name: 'Bioclar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1150', name: 'BV-Clar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1151', name: 'Bioyetin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medinet',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1152', name: 'Benprol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1153', name: 'Bioprazole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1154', name: 'Bacty-Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Flow Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1155', name: 'Bezclin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mazton Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1156', name: 'Bradex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Azron phaema',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1157', name: 'Bacitran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lisko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1158', name: 'Biotran Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1159', name: 'Biotran', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1160', name: 'Biprim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1161', name: 'Biprim Ds', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1162', name: 'Bio-Lumefar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1163', name: 'Bitether', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1164', name: 'Binaquine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'KPL',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1165', name: 'Bendole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharma Wise',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1166', name: 'Bikil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1167', name: 'Buscopharm', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Epharm',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1168', name: 'Buscomed', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Mediate',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1169', name: 'Bioferon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Segionior',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1170', name: 'Betaferon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1171', name: 'Benprofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1172', name: 'Bertolac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ambrosia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1173', name: 'Bilagol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1174', name: 'Bestolens', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Elko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1175', name: 'Benalox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1176', name: 'Bestolev', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Elko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1177', name: 'Bedzol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1178', name: 'Bendamox', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Unexo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1179', name: 'Bone-Care', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Schazoo Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1180', name: 'Bromicon', generic_name: '', brand: '',
    category: 'Antifungal', sub_category: '', manufacturer: 'Helicon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1181', name: 'Butarex + INH', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1182', name: 'Beprazole', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1183', name: 'Burnasil', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1184', name: 'Basalin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'EastWest pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1185', name: 'Bentoril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1186', name: 'BPMED', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1187', name: 'B.P.A.C.E', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1188', name: 'Basix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Xenon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1189', name: 'Befenac', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1190', name: 'Bamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1191', name: 'Bencitamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1192', name: 'Bivaclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1193', name: 'BD-cef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1194', name: 'BD-rox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1195', name: 'Bendrox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1196', name: 'Bestoxil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1197', name: 'Bio-oxil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1198', name: 'Biodroxil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1199', name: 'Benpime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1200', name: 'Bio Nex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1201', name: 'Biopime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1202', name: 'Bioprim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1203', name: 'Blupine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1204', name: 'Bactirid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1205', name: 'Benifix', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1206', name: 'Bestar', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Beste Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1207', name: 'Bexacim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pliva',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1208', name: 'Biozil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1209', name: 'Blevo', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Matrix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1210', name: 'Bs-cef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Leads Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1211', name: 'Bactimed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicraft',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1212', name: 'Bactizone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1213', name: 'Benzone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1214', name: 'Bactecef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Synchro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1215', name: 'Bacticef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Beste Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1216', name: 'Bezone', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisave',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1217', name: 'Biped', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Foray',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1218', name: 'Bacxime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1219', name: 'Biolog', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rakahposhi',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1220', name: 'Biotaxime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1221', name: 'Bioxim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medicaids',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1222', name: 'Boscef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Lowitt',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1223', name: 'Breetex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pliva',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1224', name: 'Bendoxim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1225', name: 'Breen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Goodman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1226', name: 'Buticef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Martin Dow',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1227', name: 'Bactazime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hamaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1228', name: 'BioMed', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ACE',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1229', name: 'Biozid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1230', name: 'Blotaz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1231', name: 'Breefort', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pliva',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1232', name: 'Blisson', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pulse',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1233', name: 'Blucef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Kings Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1234', name: 'Breezon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pliva',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1235', name: 'Brilgen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Envoy',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1236', name: 'Burgundy', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1237', name: 'Benroxim', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1238', name: 'Biroxime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1239', name: 'Bloxime', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1240', name: 'Bactex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Roryan Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1241', name: 'Blocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1242', name: 'Bioglobin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bioglobin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1243', name: 'Bactil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Convell',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1244', name: 'Bactocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'swiss pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1245', name: 'Bectocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Nimrall',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1246', name: 'Benicef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Benson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1247', name: 'Biocef', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1248', name: 'Biodine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1249', name: 'Bloxib', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1250', name: 'Brutek', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1251', name: 'Bravo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mcolson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1252', name: 'Balax', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shrooq',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1253', name: 'Biprotec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Jafson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1254', name: 'Brufoz', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fozan',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1255', name: 'Brufen plus', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1256', name: 'Baprofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1257', name: 'Bravofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1258', name: 'Brosun', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hisun',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1259', name: 'Brufedin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1260', name: 'Brugesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Umersons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1261', name: 'Budex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1262', name: 'Bio-Prox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bio Labs',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1263', name: 'Bloxen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1264', name: 'BCD-20', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Gillman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1265', name: 'Beladex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sapient',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1266', name: 'Beta-Lib', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Liberty',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1267', name: 'Betabest', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'ACE',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1268', name: 'Betane', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genera',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1269', name: 'Biocam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1270', name: 'Biodextrin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1271', name: 'Bruxicam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Drugs Inn',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1272', name: 'B-Rex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Panacea',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1273', name: 'Beta-1', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wns Field',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1274', name: 'Beta-20', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1275', name: 'Betacare', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'CSH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1276', name: 'Betoxi', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wise Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1277', name: 'Bewel', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Cherwel',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1278', name: 'Bexagen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genesis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1279', name: 'Bless', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Foray',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1280', name: 'Brecam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1281', name: 'Brexicam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1282', name: 'Brexidol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genome Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1283', name: 'Brixton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zephyr Pharmatec',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1284', name: 'BCG Vaccine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Berna-Hakimsons',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1285', name: 'Biseko', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nabi Qasim',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1286', name: 'Baby Bliss Cream 75gm', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1287', name: 'Brimonidine Tartrate', generic_name: '', brand: '',
    category: 'Ophthalmic', sub_category: '', manufacturer: 'Novartis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1288', name: 'Bisleri Chewable Tablets', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1289', name: 'Blinkol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Remington',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1290', name: 'B-nor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Fynk',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1291', name: 'Bubrifen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global-Vision',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1292', name: 'Buepron', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1293', name: 'Bunorfin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1294', name: 'Bupregesic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'PCW',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1295', name: 'Bambuscot', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Scotman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1296', name: 'Bambuzaf', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1297', name: 'Basthma', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1298', name: 'Buterol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hirani\'s Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1299', name: 'Butral', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Shaheen',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1300', name: 'Brancol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lotus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1301', name: 'Breath', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Grays',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1302', name: 'Bronast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1303', name: 'Bronchokast', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Linear Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1304', name: 'Bronokast', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mass-PH Health',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1305', name: 'Bronsecur', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1306', name: 'Bronchilate', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Ray Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1307', name: 'Butamol', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Ideal',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1308', name: 'Bisleri Capsules', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1309', name: 'Bonejia', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Aspin Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1310', name: 'Biofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Dawaai',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1311', name: 'Breeky', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Sami',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1312', name: 'Butrin XL', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Genetics Pharmaceuticals',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1313', name: 'Basic Flood Relief Package', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Flood Relief 2022',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1314', name: 'Bonjela Gel (10gm)', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'Reckitt',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1315', name: 'Bonedol 0.25mcg', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharm Evo',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1316', name: 'Bactroban Cream', generic_name: '', brand: '',
    category: 'Dermatology', sub_category: '', manufacturer: 'GlaxoSmithKline',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1317', name: 'Brufen Cream 30gm', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1318', name: 'Bejectal 10ML', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1319', name: 'B-loc', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Nova Med',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1320', name: 'Bekolol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Hygeia',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1321', name: 'Blocker', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Dosaco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1322', name: 'Bison', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Siza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1323', name: 'Bispirol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Kurative',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1324', name: 'Bemide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ardin',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1325', name: 'Benclamide', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Valor',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1326', name: 'Benil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Reko',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1327', name: 'Bifin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Meezab',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1328', name: 'Buphain', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Macter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1329', name: 'Bucan', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bosch',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1330', name: 'Bupine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Akson',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1331', name: 'Blissalkali', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bliss',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1332', name: 'Bacitizith', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wood Wards',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1333', name: 'Biomycin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Generic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1334', name: 'Biprim Forte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ankaz',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1335', name: 'Biovate', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wisdom',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1336', name: 'Betarex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1337', name: 'Betatek', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Innvotek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1338', name: 'Betarex-N', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1339', name: 'Biopred', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Remington',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1340', name: 'Blepharite', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Optx Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1341', name: 'Batelo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medisure',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1342', name: 'Betatek-N', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Innvotek',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1343', name: 'Bastin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Beste Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1344', name: 'Besta', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Goodman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1345', name: 'Bestin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Ferroza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1346', name: 'Bestmox', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Mediceena',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1347', name: 'Bianchi', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Noa Hemis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1348', name: 'Benda', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pharmadic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1349', name: 'Bendazol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Stanely',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1350', name: 'Bentil', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Alliance',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1351', name: 'Blokasin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1352', name: 'Bytec', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1353', name: 'Bariton', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1354', name: 'Bro-Z', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Z-jans',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1355', name: 'Bronk', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Semos',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1356', name: 'Baclor', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pliva',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1357', name: 'Benzopine', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Danas',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1358', name: 'Bepril', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'U nison',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1359', name: 'Baplow', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Tagma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1360', name: 'Benol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1361', name: 'Babilyte', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Medipak',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1362', name: 'Babisalt', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Polyfine',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1363', name: 'Baby-S', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Saydon',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1364', name: 'Bestsol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Metro',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1365', name: 'Bixo', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Vega',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1366', name: 'Biodic P', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1367', name: 'Biodic', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Biorex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1368', name: 'Bepofen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Lotus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1369', name: 'Blufen', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1370', name: 'Brufen 90ml', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'Abbott Laboratories',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1371', name: 'Budex DS Syrup', generic_name: '', brand: '',
    category: 'Respiratory', sub_category: '', manufacturer: 'Nexus',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1372', name: 'Belcam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Batala Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1373', name: 'Blunid', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bloom Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1374', name: 'Brozicam', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Pliva',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1375', name: 'Bastigon', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Safe Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1376', name: 'Betacin-N 15gm', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1377', name: 'Benzibiotic (Pencilin - G Benzathine)', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Zafa',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1378', name: 'Betaderm N', generic_name: '', brand: '',
    category: 'Cardiac', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1379', name: 'Buta', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'English Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1380', name: 'Baxterol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Baxter',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1381', name: 'Benamol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Global Pharma',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1382', name: 'Broncophyline', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Wilson\'s',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1383', name: 'Bronkonorm', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Werick',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1384', name: 'Brophyl', generic_name: '', brand: '',
    category: 'Antibiotic', sub_category: '', manufacturer: 'Stanely',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1385', name: 'Blissbroncal', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Bliss',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1386', name: 'Brankosol', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Z-jans',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1387', name: 'Bretheez', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Neo Medix',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1388', name: 'Broncolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Geofman',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1389', name: 'Broncorex', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Rex',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1390', name: 'Bronkal Oral', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Atco',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1391', name: 'Broven', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Le Mendoza',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1392', name: 'Brovolin', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Isis',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1393', name: 'Butamin', generic_name: '', brand: '',
    category: 'Painkiller', sub_category: '', manufacturer: 'PDH',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1394', name: 'Dawaai', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Generic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1395', name: 'Covid19', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Generic',
    dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
    purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
    total_stock: 0, nearest_expiry: '', status: 'active'
  },
  {
    id: 'med-1396', name: 'Delivery', generic_name: '', brand: '',
    category: 'Other', sub_category: '', manufacturer: 'Generic',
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
