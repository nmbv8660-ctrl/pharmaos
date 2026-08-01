// PharmaOS - Medical Store Management Types

export type MedicineCategory =
  | 'Antibiotic'
  | 'Painkiller'
  | 'Cardiac'
  | 'Diabetes'
  | 'Dermatology'
  | 'Gastro'
  | 'Respiratory'
  | 'Neurology'
  | 'Ophthalmic'
  | 'Vitamins'
  | 'Antifungal'
  | 'Antiviral'
  | 'Hormonal'
  | 'Other';

export type DosageForm =
  | 'Tablet'
  | 'Syrup'
  | 'Injection'
  | 'Capsule'
  | 'Cream'
  | 'Drop'
  | 'Ointment'
  | 'Powder'
  | 'Inhaler'
  | 'Suppository';

export type PackUnit =
  | 'Strip'
  | 'Bottle'
  | 'Vial'
  | 'Tube'
  | 'Box'
  | 'Sachet'
  | 'Ampoule';

export interface Medicine {
  id: string;
  name: string;
  generic_name?: string;
  brand?: string;
  category: MedicineCategory;
  sub_category?: string;
  manufacturer?: string;
  dosage_form: DosageForm;
  strength?: string;
  pack_size: number;
  unit: PackUnit;
  units_per_pack?: number; // How many individual units (tablets/capsules/ml) in one pack. e.g., 10 tablets per strip. Default 1 if not set.
  purchase_price: number;
  sale_price: number; // Price per PACK (full strip/box)
  per_unit_price?: number; // Price per individual UNIT (tablet/capsule). If not set, calculated as sale_price / units_per_pack.
  mrp: number;
  tax_percentage: number;
  reorder_level: number;
  is_prescription_required: boolean;
  is_controlled_substance: boolean;
  storage_conditions?: string;
  total_stock: number; // Total stock in PACKS (for backward compat). Individual units = total_stock * units_per_pack.
  nearest_expiry?: string;
  status: 'active' | 'discontinued' | 'archived';
  barcode?: string; // Manufacturer barcode (EAN/UPC) or self-generated code for sticker printing
  conversion_factor: number; // 1 invoice-unit = kitne actual units (e.g., 1 box = 20 tablets). Default 1.
  conversion_factor_confidence: 'unknown' | 'ai_guessed' | 'user_confirmed';
  icon_category?: string; // VISUAL-LAYER ONLY: cached category for icon display ('tablet'|'syrup'|'injection'|'cream'|'drops'|'inhaler'|'default'). Auto-detected from name if missing. Does NOT affect any business logic.
  icon_category_confidence?: 'unknown' | 'ai_guessed' | 'user_confirmed'; // SELF-LEARNING: 'user_confirmed' is used as reference for similar-named products (like conversion_factor_confidence)
}

export interface SaleItem {
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total: number;
  batch_id?: string; // For multi-batch medicines — tracks which specific batch was sold
  batch_expiry?: string; // Expiry of the sold batch (for receipt/audit)
  sale_mode?: 'pack' | 'unit'; // Whether sold as full pack or individual units
  units_sold?: number; // If sale_mode='unit', how many individual units were sold
  units_per_pack?: number; // Units per pack at time of sale (for audit)
}

export interface Sale {
  id: string;
  invoice_number: string;
  branch_id?: string; // MULTI-BRANCH: which branch made this sale
  patient_name?: string;
  patient_phone?: string;
  items: SaleItem[];
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_method: 'cash' | 'card' | 'upi' | 'credit';
  payment_status: 'paid' | 'pending' | 'partial';
  sale_date: string;
  seller_id?: string;
  seller_name?: string;
  // DRAP Compliance
  buyer_cnic?: string;
  has_controlled_items?: boolean;
  prescription_ref?: string;
  // FBR POS
  fbr_pos_invoice_id?: string;
  fbr_pos_qr_data?: string;
  // UDHAAR (Customer Credit) — populated when payment_method === 'credit'
  customer_id?: string;
  customer_name?: string;
  amount_paid?: number;        // Amount paid at sale time (for partial credit sales)
  amount_due?: number;         // Remaining balance (total_amount - amount_paid)
  due_date?: string;           // Optional due date for the credit
}

export interface Supplier {
  id: string;
  name: string;
  contact_person?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  credit_days: number;
  payment_terms?: string;
  is_active: boolean;
}

export interface Inventory {
  id: string;
  branch_id?: string; // MULTI-BRANCH: which branch holds this stock batch
  medicine_id: string;
  medicine_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: number; // Quantity in PACKS
  initial_quantity: number; // Initial quantity in PACKS
  location?: string;
  supplier_id?: string;
  supplier_name?: string;
  purchase_date?: string;
  purchase_price: number;
  purchase_invoice_number?: string;
  sale_price?: number; // Per-batch sale price (for multi-batch medicines with different prices)
  units_per_pack?: number; // How many individual units per pack (for unit-level selling)
  loose_units?: number; // Partial pack units available (e.g., 5 tablets from a broken strip of 10)
}

export type SellerRole = 'seller' | 'senior_seller' | 'manager' | 'admin';

export interface SellerPermissions {
  can_approve_returns?: boolean;
  can_edit_prices?: boolean;
  can_view_cost_price?: boolean;
  can_edit_stock?: boolean;
  can_access_reports?: boolean;
  can_manage_sellers?: boolean;
  can_access_suppliers?: boolean;
  can_bulk_import?: boolean;
  can_view_audit_log?: boolean;
  max_discount_percent?: number;
}

export interface Seller {
  id: string;
  seller_code: string;
  full_name: string;
  pin_hash: string;
  branch_id?: string; // MULTI-BRANCH: which branch this seller is assigned to (null = all branches)
  role: SellerRole;
  shift: 'morning' | 'evening' | 'night' | 'full_day';
  discount_limit: number;
  commission_rate: number;
  sales_target?: number;
  is_active: boolean;
  is_locked: boolean;
  failed_attempts: number;
  locked_until?: string;
  last_login?: string;
  permissions?: SellerPermissions;
}

export interface SellerSession {
  id: string;
  seller_id: string;
  seller_code: string;
  seller_name: string;
  login_time: string;
  logout_time?: string;
  total_sales_amount: number;
  total_invoices: number;
  total_returns: number;
  status: 'active' | 'closed' | 'force_closed';
  shift: string;
}

export interface PharmacyProfile {
  pharmacy_name: string;
  owner_name: string;
  owner_phone: string;
  owner_email?: string;
  address?: string;
  city?: string;
  phone?: string;
  license_number?: string;
  drug_sales_license_number?: string;
  drug_sales_license_expiry?: string;
  invoice_prefix: string;
  tax_rate: number;
  currency: string;
  is_setup_complete: boolean;
  // FBR Tier-1 POS Integration (optional — per store)
  // Store owner enters these once they have FBR registration.
  // When fbr_ntn is empty, FBR reporting is skipped (system works normally).
  fbr_ntn?: string;                // National Tax Number
  fbr_strn?: string;               // Sales Tax Registration Number
  fbr_pos_id?: string;             // POS Registration Number (assigned by FBR)
  fbr_api_token?: string;          // API token from FBR portal
  fbr_pos_type?: 'tier-1' | 'tier-2';  // Tier-1 = real-time reporting
}

export interface Patient {
  id: string;
  full_name: string;
  phone: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  address?: string;
  city?: string;
  email?: string;
  allergies?: string;
  chronic_conditions?: string;
  notes?: string;
  patient_code: string;
  last_visit?: string;
  visit_count: number;
  total_purchases: number;
}

export interface PrescriptionItem {
  medicine_id?: string;
  medicine_name: string;
  strength?: string;
  quantity_prescribed: number;
  quantity_dispensed: number;
  frequency: string;
  duration_days: number;
  dosage_instructions?: string;
}

export interface Prescription {
  id: string;
  patient_id?: string;
  patient_name: string;
  patient_phone?: string;
  doctor_name: string;
  doctor_phone?: string;
  prescription_date: string;
  valid_until?: string;
  followup_date?: string;
  diagnosis?: string;
  notes?: string;
  medicines: PrescriptionItem[];
  status: 'active' | 'dispensed' | 'partial' | 'expired' | 'cancelled';
}

export interface Expense {
  id: string;
  branch_id?: string; // MULTI-BRANCH: which branch incurred this expense
  expense_date: string;
  category: string;
  title: string;
  amount: number;
  payment_method?: string;
  reference_number?: string;
  vendor_name?: string;
  notes?: string;
  is_recurring: boolean;
}

export interface Return {
  id: string;
  branch_id?: string; // MULTI-BRANCH: which branch processed this return
  original_invoice_id?: string;
  original_invoice_number?: string;
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  amount: number;
  reason: string;
  return_date: string;
  status: 'pending_approval' | 'approved' | 'rejected';
  processed_by?: string;
  refund_amount?: number;
  restocked?: boolean;
}

export interface SupplierPayment {
  id: string;
  supplier_id: string;
  supplier_name: string;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'bank_transfer' | 'cheque' | 'easypaisa';
  reference_number?: string;
  notes?: string;
  recorded_by?: string;
}

export interface SupplierPurchase {
  id: string;
  supplier_id: string;
  supplier_name: string;
  invoice_number: string;
  purchase_date: string;
  total_amount: number;
  paid_amount: number;
  status: 'unpaid' | 'partial' | 'paid';
  due_date?: string;
  notes?: string;
}

// ============================================================
// CUSTOMER (UDHAAR) TYPES
// ============================================================
// Customers are separate from Suppliers. A Customer is a pharmacy
// buyer who may purchase on credit (Udhaar). Each customer can have
// an optional credit_limit — if their outstanding balance would
// exceed this limit, the seller is warned at POS checkout.

export interface Customer {
  id: string;
  name: string;
  phone: string;
  cnic?: string;              // Optional CNIC (national ID)
  address?: string;
  city?: string;
  credit_limit: number;       // 0 = no limit / unlimited
  notes?: string;
  is_active: boolean;
  created_at: string;
}

// A CustomerPayment is a payment received against a customer's
// outstanding udhaar balance (partial or full settlement).
export interface CustomerPayment {
  id: string;
  customer_id: string;
  customer_name: string;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'card' | 'upi' | 'easypaisa' | 'bank_transfer';
  reference_number?: string;
  notes?: string;
  recorded_by?: string;       // seller/manager name who recorded
}

export interface Branch {
  id: string;
  name: string;
  address?: string;
  city?: string;
  phone?: string;
  manager_name?: string;
  is_active: boolean;
  is_main: boolean;
}

export interface OnlineOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  items: SaleItem[];
  total_amount: number;
  order_date: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  payment_method: 'cash_on_delivery' | 'online_paid' | 'card_on_delivery';
  delivery_charges?: number;
  notes?: string;
  branch_id?: string;
}

export interface ExpiryAlert {
  id: string;
  medicine_id: string;
  medicine_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  days_until_expiry: number;
  severity: 'critical' | 'warning' | 'notice';
  value_at_risk: number;
  acknowledged: boolean;
}

export type AppRoute =
  | 'dashboard'
  | 'billing'
  | 'medicines'
  | 'ai-agents'
  | 'prescriptions'
  | 'patients'
  | 'suppliers'
  | 'expenses'
  | 'reports'
  | 'settings'
  | 'bulk-import'
  | 'stock-receiving'
  | 'returns'
  | 'supplier-payments'
  | 'expiry-alerts'
  | 'branches'
  | 'online-orders'
  | 'interaction-checker'
  | 'seller-management'
  | 'ai-features'
  | 'audit-log'
  | 'license'
  | 'store-manager'
  | 'returns-history'
  | 'migration-wizard'
  | 'pricing'
  | 'payment-requests'
  | 'renew-plan'
  | 'customers'
  | 'customer-ledger'
  | 'fbr-settings'
  | 'inventory-financing'
  | 'reorder-drafts'
  | 'substitute-admin'
  | 'purchase-orders'
  | 'grant-lifetime';

export type UserRole = 'admin' | 'owner' | 'manager' | 'seller';

export interface StockTransfer {
  id: string;
  from_branch_id: string;
  from_branch_name: string;
  to_branch_id: string;
  to_branch_name: string;
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  requested_by: string;
  requested_at: string;
  approved_by?: string;
  approved_at?: string;
  notes?: string;
}

// ============================================================
// MULTI-STORE ACCOUNT SYSTEM
// ============================================================
export interface StoreAccount {
  id: string;
  store_name: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  password: string;
  store_pin?: string;
  address?: string;
  city?: string;
  license_number?: string;
  created_at: string;
  is_active: boolean;
  /**
   * INTERNAL DEV/TESTING ACCOUNT — do not expose in production marketing or public signup.
   * When true: bypasses trial/license expiry checks, AI usage cap, payment request flow.
   * Seeded hardcoded account only — cannot be created via normal registration.
   */
  is_dev_account?: boolean;
  /**
   * PLATFORM ADMIN — the software owner (not a client pharmacy owner).
   * When true: can see Payment Requests panel, approve/reject payments.
   * Regular store accounts NEVER have this flag, even their "Owner" role login.
   * Only the Dev John / Platform Admin seeded account has this.
   */
  is_platform_admin?: boolean;
}

export interface SellerStats {
  seller_id: string;
  seller_code: string;
  seller_name: string;
  total_sales: number;
  total_invoices: number;
  total_revenue: number;
  total_returns: number;
  total_refunds: number;
  total_commission: number;
  total_discount_given: number;
  profit_estimate: number;
  shift: string;
  last_login?: string;
  is_active: boolean;
}
