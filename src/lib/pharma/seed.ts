import type { Medicine, Supplier, Seller, Patient, Prescription, Inventory, Expense } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36).substr(-4);

// Pre-populated Medicines (realistic medical store catalog)
export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med-b1', name: 'Baclosal 10mg', generic_name: 'Baclofen', brand: 'Baclosal',
    category: 'Neurology', sub_category: 'Muscle Relaxants', manufacturer: 'Polpharma',
    dosage_form: 'Tablet', strength: '10mg', pack_size: 50, unit: 'Box',
    purchase_price: 450, sale_price: 550, mrp: 580, tax_percentage: 0, reorder_level: 5,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 45, nearest_expiry: '2027-12-30', status: 'active'
  },
  {
    id: 'med-b3', name: 'Bactoclav 375mg', generic_name: 'Co-Amoxiclav', brand: 'Bactoclav',
    category: 'Antibiotic', sub_category: 'Penicillins', manufacturer: 'Bosch Pharmaceuticals',
    dosage_form: 'Tablet', strength: '375mg', pack_size: 6, unit: 'Strip',
    purchase_price: 180, sale_price: 220, mrp: 235, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 60, nearest_expiry: '2027-06-20', status: 'active'
  },
  {
    id: 'med-b4', name: 'Bactoclav 625mg', generic_name: 'Co-Amoxiclav', brand: 'Bactoclav',
    category: 'Antibiotic', sub_category: 'Penicillins', manufacturer: 'Bosch Pharmaceuticals',
    dosage_form: 'Tablet', strength: '625mg', pack_size: 10, unit: 'Strip',
    purchase_price: 310, sale_price: 380, mrp: 410, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Protect from moisture',
    total_stock: 80, nearest_expiry: '2027-09-12', status: 'active'
  },
  {
    id: 'med-b7', name: 'Bactroban Ointment 2%', generic_name: 'Mupirocin', brand: 'Bactroban',
    category: 'Dermatology', sub_category: 'Topical Antibiotics', manufacturer: 'GSK',
    dosage_form: 'Ointment', strength: '2%', pack_size: 1, unit: 'Tube',
    purchase_price: 145, sale_price: 180, mrp: 195, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 50, nearest_expiry: '2027-11-15', status: 'active'
  },
  {
    id: 'med-b9', name: 'Bafol Tablet 5mg', generic_name: 'Folic Acid', brand: 'Bafol',
    category: 'Vitamins', sub_category: 'Folate Supplements', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '5mg', pack_size: 100, unit: 'Bottle',
    purchase_price: 90, sale_price: 120, mrp: 130, tax_percentage: 0, reorder_level: 20,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Keep dry',
    total_stock: 120, nearest_expiry: '2028-03-30', status: 'active'
  },
  {
    id: 'med-b10', name: 'Balance Suspension 120ml', generic_name: 'Antacid Complex', brand: 'Balance',
    category: 'Gastro', sub_category: 'Antacids', manufacturer: 'Platinum Pharmaceuticals',
    dosage_form: 'Syrup', strength: '120ml', pack_size: 1, unit: 'Bottle',
    purchase_price: 75, sale_price: 98, mrp: 105, tax_percentage: 0, reorder_level: 12,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Shake well before use',
    total_stock: 65, nearest_expiry: '2027-05-15', status: 'active'
  },
  {
    id: 'med-b18', name: 'Benadryl Syrup 120ml', generic_name: 'Diphenhydramine', brand: 'Benadryl',
    category: 'Respiratory', sub_category: 'Antihistamines', manufacturer: 'Johnson & Johnson',
    dosage_form: 'Syrup', strength: '12.5mg/5ml', pack_size: 1, unit: 'Bottle',
    purchase_price: 95, sale_price: 125, mrp: 135, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store at room temperature',
    total_stock: 75, nearest_expiry: '2027-10-31', status: 'active'
  },
  {
    id: 'med-b19', name: 'Benecard 20mg', generic_name: 'Benidipine', brand: 'Benecard',
    category: 'Cardiac', sub_category: 'Calcium Channel Blockers', manufacturer: 'Highnoon Laboratories',
    dosage_form: 'Tablet', strength: '20mg', pack_size: 14, unit: 'Strip',
    purchase_price: 280, sale_price: 350, mrp: 380, tax_percentage: 0, reorder_level: 8,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store dry below 30°C',
    total_stock: 35, nearest_expiry: '2027-12-05', status: 'active'
  },
  {
    id: 'med-b29', name: 'Beta-one 5mg', generic_name: 'Bisoprolol', brand: 'Beta-one',
    category: 'Cardiac', sub_category: 'Beta Blockers', manufacturer: 'Sami Pharmaceuticals',
    dosage_form: 'Tablet', strength: '5mg', pack_size: 14, unit: 'Strip',
    purchase_price: 175, sale_price: 220, mrp: 240, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store dry below 30°C',
    total_stock: 85, nearest_expiry: '2027-12-18', status: 'active'
  },
  {
    id: 'med-b32', name: 'Betacard 50mg', generic_name: 'Atenolol', brand: 'Betacard',
    category: 'Cardiac', sub_category: 'Beta Blockers', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '50mg', pack_size: 20, unit: 'Strip',
    purchase_price: 140, sale_price: 180, mrp: 200, tax_percentage: 0, reorder_level: 12,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 95, nearest_expiry: '2027-08-20', status: 'active'
  },
  {
    id: 'med-b35', name: 'Betadine Solution 10% 60ml', generic_name: 'Povidone-Iodine', brand: 'Betadine',
    category: 'Other', sub_category: 'Antiseptics', manufacturer: 'Mundipharma',
    dosage_form: 'Drop', strength: '10%', pack_size: 1, unit: 'Bottle',
    purchase_price: 135, sale_price: 175, mrp: 190, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store at room temp',
    total_stock: 140, nearest_expiry: '2028-04-15', status: 'active'
  },
  {
    id: 'med-b37', name: 'Betahistine 8mg', generic_name: 'Betahistine', brand: 'Serc',
    category: 'Neurology', sub_category: 'Antivertigo Agents', manufacturer: 'Abbott',
    dosage_form: 'Tablet', strength: '8mg', pack_size: 30, unit: 'Box',
    purchase_price: 180, sale_price: 230, mrp: 250, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store in dry place',
    total_stock: 50, nearest_expiry: '2027-08-15', status: 'active'
  },
  {
    id: 'med-a1', name: 'Augmentin 625mg', generic_name: 'Co-Amoxiclav', brand: 'Augmentin',
    category: 'Antibiotic', sub_category: 'Penicillins', manufacturer: 'GSK',
    dosage_form: 'Tablet', strength: '625mg', pack_size: 6, unit: 'Strip',
    purchase_price: 340, sale_price: 420, mrp: 450, tax_percentage: 0, reorder_level: 20,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Protect from moisture',
    total_stock: 120, nearest_expiry: '2027-07-22', status: 'active'
  },
  {
    id: 'med-a2', name: 'Amoxicillin 500mg', generic_name: 'Amoxicillin', brand: 'Generic',
    category: 'Antibiotic', sub_category: 'Penicillins', manufacturer: 'GSK',
    dosage_form: 'Capsule', strength: '500mg', pack_size: 10, unit: 'Strip',
    purchase_price: 120, sale_price: 155, mrp: 170, tax_percentage: 0, reorder_level: 25,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 200, nearest_expiry: '2027-09-10', status: 'active'
  },
  {
    id: 'med-p1', name: 'Panadol Extra 500mg', generic_name: 'Paracetamol + Caffeine', brand: 'Panadol',
    category: 'Painkiller', sub_category: 'Analgesics', manufacturer: 'GSK',
    dosage_form: 'Tablet', strength: '500mg', pack_size: 24, unit: 'Strip',
    purchase_price: 85, sale_price: 110, mrp: 120, tax_percentage: 0, reorder_level: 30,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 250, nearest_expiry: '2028-06-30', status: 'active'
  },
  {
    id: 'med-p2', name: 'Brufen 400mg', generic_name: 'Ibuprofen', brand: 'Brufen',
    category: 'Painkiller', sub_category: 'NSAIDs', manufacturer: 'Abbott',
    dosage_form: 'Tablet', strength: '400mg', pack_size: 30, unit: 'Bottle',
    purchase_price: 180, sale_price: 230, mrp: 250, tax_percentage: 0, reorder_level: 20,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 180, nearest_expiry: '2027-11-20', status: 'active'
  },
  {
    id: 'med-p3', name: 'Calpol 500mg', generic_name: 'Paracetamol', brand: 'Calpol',
    category: 'Painkiller', sub_category: 'Analgesics', manufacturer: 'GSK',
    dosage_form: 'Tablet', strength: '500mg', pack_size: 15, unit: 'Strip',
    purchase_price: 45, sale_price: 60, mrp: 65, tax_percentage: 0, reorder_level: 40,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 300, nearest_expiry: '2028-01-15', status: 'active'
  },
  {
    id: 'med-g1', name: 'Glucophage 500mg', generic_name: 'Metformin', brand: 'Glucophage',
    category: 'Diabetes', sub_category: 'Biguanides', manufacturer: 'Merck',
    dosage_form: 'Tablet', strength: '500mg', pack_size: 20, unit: 'Strip',
    purchase_price: 110, sale_price: 145, mrp: 160, tax_percentage: 0, reorder_level: 20,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 160, nearest_expiry: '2027-10-05', status: 'active'
  },
  {
    id: 'med-g2', name: 'Amaryl 2mg', generic_name: 'Glimepiride', brand: 'Amaryl',
    category: 'Diabetes', sub_category: 'Sulfonylureas', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '2mg', pack_size: 30, unit: 'Box',
    purchase_price: 320, sale_price: 395, mrp: 420, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 90, nearest_expiry: '2027-08-28', status: 'active'
  },
  {
    id: 'med-l1', name: 'Lipiget 20mg', generic_name: 'Atorvastatin', brand: 'Lipiget',
    category: 'Cardiac', sub_category: 'Statins', manufacturer: 'Getz Pharma',
    dosage_form: 'Tablet', strength: '20mg', pack_size: 14, unit: 'Strip',
    purchase_price: 220, sale_price: 280, mrp: 305, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 110, nearest_expiry: '2027-12-10', status: 'active'
  },
  {
    id: 'med-c1', name: 'Concor 5mg', generic_name: 'Bisoprolol', brand: 'Concor',
    category: 'Cardiac', sub_category: 'Beta Blockers', manufacturer: 'Merck',
    dosage_form: 'Tablet', strength: '5mg', pack_size: 30, unit: 'Box',
    purchase_price: 280, sale_price: 350, mrp: 380, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 70, nearest_expiry: '2027-11-08', status: 'active'
  },
  {
    id: 'med-d1', name: 'Disprol Syrup 100ml', generic_name: 'Paracetamol', brand: 'Disprol',
    category: 'Painkiller', sub_category: 'Analgesics', manufacturer: 'Reckitt Benckiser',
    dosage_form: 'Syrup', strength: '120mg/5ml', pack_size: 1, unit: 'Bottle',
    purchase_price: 65, sale_price: 85, mrp: 95, tax_percentage: 0, reorder_level: 20,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 140, nearest_expiry: '2028-02-20', status: 'active'
  },
  {
    id: 'med-r1', name: 'Risek 20mg', generic_name: 'Omeprazole', brand: 'Risek',
    category: 'Gastro', sub_category: 'Proton Pump Inhibitors', manufacturer: 'Getz Pharma',
    dosage_form: 'Capsule', strength: '20mg', pack_size: 14, unit: 'Strip',
    purchase_price: 165, sale_price: 210, mrp: 230, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 130, nearest_expiry: '2027-09-25', status: 'active'
  },
  {
    id: 'med-v1', name: 'Centrum Adults', generic_name: 'Multivitamin Complex', brand: 'Centrum',
    category: 'Vitamins', sub_category: 'Multivitamins', manufacturer: 'Pfizer',
    dosage_form: 'Tablet', strength: 'Standard', pack_size: 30, unit: 'Bottle',
    purchase_price: 850, sale_price: 1050, mrp: 1150, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 60, nearest_expiry: '2028-05-30', status: 'active'
  },
  {
    id: 'med-v2', name: 'Vitamin C 1000mg', generic_name: 'Ascorbic Acid', brand: 'Generic',
    category: 'Vitamins', sub_category: 'Vitamin C', manufacturer: 'Searle',
    dosage_form: 'Tablet', strength: '1000mg', pack_size: 10, unit: 'Strip',
    purchase_price: 90, sale_price: 120, mrp: 130, tax_percentage: 0, reorder_level: 30,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 220, nearest_expiry: '2028-03-12', status: 'active'
  },
  {
    id: 'med-d2', name: 'Drixine Nasal Spray', generic_name: 'Oxymetazoline', brand: 'Drixine',
    category: 'Respiratory', sub_category: 'Nasal Decongestants', manufacturer: 'Bayer',
    dosage_form: 'Drop', strength: '0.05%', pack_size: 1, unit: 'Bottle',
    purchase_price: 240, sale_price: 300, mrp: 325, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: false, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 45, nearest_expiry: '2027-07-18', status: 'active'
  },
  {
    id: 'med-o1', name: 'Ospamox 500mg', generic_name: 'Amoxicillin', brand: 'Ospamox',
    category: 'Antibiotic', sub_category: 'Penicillins', manufacturer: 'Sandoz',
    dosage_form: 'Capsule', strength: '500mg', pack_size: 20, unit: 'Strip',
    purchase_price: 210, sale_price: 265, mrp: 290, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 3, nearest_expiry: '2027-06-05', status: 'active'
  },
  {
    id: 'med-o2', name: 'Omeprazole 40mg IV', generic_name: 'Omeprazole', brand: 'Generic',
    category: 'Gastro', sub_category: 'Proton Pump Inhibitors', manufacturer: 'Bio-Equitop',
    dosage_form: 'Injection', strength: '40mg', pack_size: 1, unit: 'Vial',
    purchase_price: 180, sale_price: 230, mrp: 250, tax_percentage: 0, reorder_level: 10,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 0, nearest_expiry: '2027-04-30', status: 'active'
  },
  {
    id: 'med-t1', name: 'Telfast 120mg', generic_name: 'Fexofenadine', brand: 'Telfast',
    category: 'Respiratory', sub_category: 'Antihistamines', manufacturer: 'Sanofi',
    dosage_form: 'Tablet', strength: '120mg', pack_size: 10, unit: 'Strip',
    purchase_price: 280, sale_price: 350, mrp: 380, tax_percentage: 0, reorder_level: 12,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 85, nearest_expiry: '2027-10-22', status: 'active'
  },
  {
    id: 'med-c2', name: 'Ciproxin 500mg', generic_name: 'Ciprofloxacin', brand: 'Ciproxin',
    category: 'Antibiotic', sub_category: 'Quinolones', manufacturer: 'Bayer',
    dosage_form: 'Tablet', strength: '500mg', pack_size: 10, unit: 'Strip',
    purchase_price: 240, sale_price: 300, mrp: 325, tax_percentage: 0, reorder_level: 15,
    is_prescription_required: true, is_controlled_substance: false, storage_conditions: 'Store below 25°C',
    total_stock: 95, nearest_expiry: '2027-09-15', status: 'active'
  },
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'GSK Pakistan', contact_person: 'Ahmed Raza', phone: '021-111-475-475', email: 'orders@gsk.pk', address: 'Plot 23, Korangi Industrial Area', city: 'Karachi', credit_days: 30, payment_terms: 'Net 30', is_active: true },
  { id: 'sup-2', name: 'Getz Pharma', contact_person: 'Sana Khan', phone: '021-111-438-938', email: 'supply@getzpharma.com', address: 'Plot 38, Korangi Creek', city: 'Karachi', credit_days: 45, payment_terms: 'Net 45', is_active: true },
  { id: 'sup-3', name: 'Abbott Laboratories', contact_person: 'Bilal Hussain', phone: '021-111-222-666', email: 'orders@abbott.pk', address: 'B-21, SITE Industrial Area', city: 'Karachi', credit_days: 30, payment_terms: 'Net 30', is_active: true },
  { id: 'sup-4', name: 'Searle Pakistan', contact_person: 'Fatima Ali', phone: '021-111-732-753', email: 'info@searle.pk', address: 'Plot 164, Korangi', city: 'Karachi', credit_days: 60, payment_terms: 'Net 60', is_active: true },
  { id: 'sup-5', name: 'Highnoon Laboratories', contact_person: 'Usman Sheikh', phone: '042-111-444-222', email: 'supply@highnoon.com', address: '27-KM Ferozepur Road', city: 'Lahore', credit_days: 30, payment_terms: 'Net 30', is_active: true },
];

export const INITIAL_SELLERS: Seller[] = [
  { id: 'sel-1', seller_code: 'S001', full_name: 'Imran Qureshi', pin_hash: '1234', role: 'senior_seller', shift: 'morning', discount_limit: 10, commission_rate: 2, sales_target: 50000, is_active: true, is_locked: false, failed_attempts: 0 },
  { id: 'sel-2', seller_code: 'S002', full_name: 'Ayesha Malik', pin_hash: '2345', role: 'seller', shift: 'evening', discount_limit: 5, commission_rate: 1.5, sales_target: 40000, is_active: true, is_locked: false, failed_attempts: 0 },
  { id: 'sel-3', seller_code: 'S003', full_name: 'Hamza Siddiqui', pin_hash: '3456', role: 'seller', shift: 'morning', discount_limit: 5, commission_rate: 1.5, sales_target: 40000, is_active: true, is_locked: false, failed_attempts: 0 },
  { id: 'sel-4', seller_code: 'M001', full_name: 'Sadia Rahman', pin_hash: '4567', role: 'manager', shift: 'full_day', discount_limit: 20, commission_rate: 3, is_active: true, is_locked: false, failed_attempts: 0 },
];

export const INITIAL_PATIENTS: Patient[] = [
  { id: 'pat-1', full_name: 'Muhammad Asif', phone: '0300-1234567', age: 45, gender: 'Male', address: 'House 12, Gulshan-e-Iqbal', city: 'Karachi', patient_code: 'P-001', visit_count: 5, total_purchases: 12500, last_visit: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'pat-2', full_name: 'Nadia Hussain', phone: '0321-9876543', age: 32, gender: 'Female', address: 'Flat 4B, Clifton', city: 'Karachi', patient_code: 'P-002', visit_count: 3, total_purchases: 8200, last_visit: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: 'pat-3', full_name: 'Abdul Rehman', phone: '0345-5555432', age: 58, gender: 'Male', address: 'Block 7, Johar Town', city: 'Lahore', patient_code: 'P-003', visit_count: 8, total_purchases: 34600, last_visit: new Date(Date.now() - 86400000 * 1).toISOString() },
];

export const INITIAL_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'rx-1', patient_name: 'Muhammad Asif', patient_phone: '0300-1234567',
    doctor_name: 'Dr. Khalid Mehmood', prescription_date: new Date().toISOString().split('T')[0],
    valid_until: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    diagnosis: 'Hypertension',
    medicines: [
      { medicine_name: 'Betacard 50mg', quantity_prescribed: 14, quantity_dispensed: 0, frequency: '1-0-1', duration_days: 14 },
      { medicine_name: 'Concor 5mg', quantity_prescribed: 30, quantity_dispensed: 0, frequency: '1-0-0', duration_days: 30 },
    ],
    status: 'active'
  },
  {
    id: 'rx-2', patient_name: 'Nadia Hussain', patient_phone: '0321-9876543',
    doctor_name: 'Dr. Sarah Ahmed', prescription_date: new Date().toISOString().split('T')[0],
    valid_until: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    diagnosis: 'Respiratory Infection',
    medicines: [
      { medicine_name: 'Augmentin 625mg', quantity_prescribed: 12, quantity_dispensed: 0, frequency: '1-0-1', duration_days: 6 },
      { medicine_name: 'Telfast 120mg', quantity_prescribed: 10, quantity_dispensed: 0, frequency: '1-0-0', duration_days: 10 },
    ],
    status: 'active'
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  { id: 'exp-1', expense_date: new Date().toISOString().split('T')[0], category: 'Rent', title: 'Shop Monthly Rent', amount: 45000, payment_method: 'bank_transfer', is_recurring: true, vendor_name: 'Property Owner' },
  { id: 'exp-2', expense_date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], category: 'Electricity', title: 'Electricity Bill - Current Month', amount: 12500, payment_method: 'cash', is_recurring: true, vendor_name: 'K-Electric' },
  { id: 'exp-3', expense_date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0], category: 'Staff Salary', title: 'Staff Salary - Seller S001', amount: 35000, payment_method: 'cash', is_recurring: true },
];

// Generate inventory batches from medicines
export function generateInitialInventory(medicines: Medicine[]): Inventory[] {
  const inventory: Inventory[] = [];
  medicines.forEach((med, idx) => {
    if (med.total_stock > 0) {
      inventory.push({
        id: `inv-${idx + 1}`,
        medicine_id: med.id,
        medicine_name: med.name,
        batch_number: `BN${String(idx + 1).padStart(4, '0')}`,
        expiry_date: med.nearest_expiry || '2027-12-31',
        quantity: med.total_stock,
        initial_quantity: Math.ceil(med.total_stock * 1.2),
        location: idx % 2 === 0 ? 'Shelf A' : 'Shelf B',
        supplier_id: INITIAL_SUPPLIERS[idx % INITIAL_SUPPLIERS.length].id,
        supplier_name: INITIAL_SUPPLIERS[idx % INITIAL_SUPPLIERS.length].name,
        purchase_date: new Date(Date.now() - 86400000 * 30).toISOString().split('T')[0],
        purchase_price: med.purchase_price,
        purchase_invoice_number: `PINV-${String(idx + 1).padStart(4, '0')}`,
      });
    }
  });
  return inventory;
}

// Generate some sample sales for the dashboard
export function generateInitialSales(): any[] {
  const meds = INITIAL_MEDICINES;
  const sales: any[] = [];
  const now = Date.now();

  for (let day = 0; day < 5; day++) {
    const salesCount = Math.floor(Math.random() * 4) + 2;
    for (let i = 0; i < salesCount; i++) {
      const itemCount = Math.floor(Math.random() * 3) + 1;
      const items: any[] = [];
      let subtotal = 0;
      for (let j = 0; j < itemCount; j++) {
        const med = meds[Math.floor(Math.random() * meds.length)];
        const qty = Math.floor(Math.random() * 3) + 1;
        const total = qty * med.sale_price;
        items.push({
          medicine_id: med.id,
          medicine_name: med.name,
          quantity: qty,
          unit_price: med.sale_price,
          discount: 0,
          total
        });
        subtotal += total;
      }
      const tax = Math.round(subtotal * 0.0);
      const saleDate = new Date(now - day * 86400000 - i * 3600000).toISOString();
      sales.push({
        id: `sale-init-${day}-${i}`,
        invoice_number: `INV-${String(1000 + day * 10 + i)}`,
        items,
        subtotal,
        tax_amount: tax,
        discount_amount: 0,
        total_amount: subtotal + tax,
        payment_method: ['cash', 'card', 'upi'][Math.floor(Math.random() * 3)],
        payment_status: 'paid',
        sale_date: saleDate,
        seller_name: ['Imran Qureshi', 'Ayesha Malik', 'Hamza Siddiqui'][Math.floor(Math.random() * 3)],
      });
    }
  }
  return sales.sort((a, b) => new Date(b.sale_date).getTime() - new Date(a.sale_date).getTime());
}
