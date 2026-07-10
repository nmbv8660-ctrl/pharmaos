() => {
  const acctId = localStorage.getItem('po_active_account');
  const invKey = 'po_' + acctId + '_inventory';
  const salesKey = 'po_' + acctId + '_sales';
  const sellersKey = 'po_' + acctId + '_sellers';
  const expensesKey = 'po_' + acctId + '_expenses';
  const medKey = 'po_' + acctId + '_medicines';

  localStorage.setItem(sellersKey, JSON.stringify([
    { id: 'seller-1', seller_code: 'S001', full_name: 'Ahmed', role: 'seller', discount_limit: 15, is_active: true },
    { id: 'seller-2', seller_code: 'S002', full_name: 'Fatima', role: 'seller', discount_limit: 10, is_active: true }
  ]));

  const inventory = [
    { id: 'inv-1', medicine_id: 'med-1', medicine_name: 'Panadol 500mg', batch_number: 'BN-001', expiry_date: '2027-06-30', quantity: 100, initial_quantity: 100, purchase_price: 8, sale_price: 10 },
    { id: 'inv-2', medicine_id: 'med-2', medicine_name: 'Augmentin 625mg', batch_number: 'BN-002', expiry_date: '2026-08-15', quantity: 50, initial_quantity: 50, purchase_price: 150, sale_price: 180 },
    { id: 'inv-3', medicine_id: 'med-3', medicine_name: 'Brufen 400mg', batch_number: 'BN-003', expiry_date: '2026-07-31', quantity: 30, initial_quantity: 30, purchase_price: 12, sale_price: 15 },
    { id: 'inv-4', medicine_id: 'med-4', medicine_name: 'Risek 20mg', batch_number: 'BN-004', expiry_date: '2027-01-31', quantity: 40, initial_quantity: 40, purchase_price: 100, sale_price: 120 },
    { id: 'inv-5', medicine_id: 'med-5', medicine_name: 'Glucophage 500mg', batch_number: 'BN-005', expiry_date: '2026-09-30', quantity: 60, initial_quantity: 60, purchase_price: 8, sale_price: 12 },
    { id: 'inv-6', medicine_id: 'med-6', medicine_name: 'Loprin 75mg', batch_number: 'BN-006', expiry_date: '2027-03-31', quantity: 80, initial_quantity: 80, purchase_price: 2, sale_price: 3 }
  ];
  localStorage.setItem(invKey, JSON.stringify(inventory));

  const meds = [
    { id: 'med-1', name: 'Panadol 500mg', generic_name: 'Paracetamol', manufacturer: 'GSK', strength: '500mg', dosage_form: 'Tablet', sale_price: 10, mrp: 10, purchase_price: 8, total_stock: 100, nearest_expiry: '2027-06-30', reorder_level: 10, status: 'active', category: 'Painkiller', unit: 'Strip', pack_size: 1 },
    { id: 'med-2', name: 'Augmentin 625mg', generic_name: 'Co-Amoxiclav', manufacturer: 'GSK', strength: '625mg', dosage_form: 'Tablet', sale_price: 180, mrp: 180, purchase_price: 150, total_stock: 50, nearest_expiry: '2026-08-15', reorder_level: 10, status: 'active', category: 'Antibiotic', unit: 'Strip', pack_size: 1 },
    { id: 'med-3', name: 'Brufen 400mg', generic_name: 'Ibuprofen', manufacturer: 'Abbott', strength: '400mg', dosage_form: 'Tablet', sale_price: 15, mrp: 15, purchase_price: 12, total_stock: 30, nearest_expiry: '2026-07-31', reorder_level: 10, status: 'active', category: 'Painkiller', unit: 'Strip', pack_size: 1 },
    { id: 'med-4', name: 'Risek 20mg', generic_name: 'Omeprazole', manufacturer: 'Getz', strength: '20mg', dosage_form: 'Capsule', sale_price: 120, mrp: 120, purchase_price: 100, total_stock: 40, nearest_expiry: '2027-01-31', reorder_level: 10, status: 'active', category: 'Gastro', unit: 'Strip', pack_size: 1 },
    { id: 'med-5', name: 'Glucophage 500mg', generic_name: 'Metformin', manufacturer: 'Merck', strength: '500mg', dosage_form: 'Tablet', sale_price: 12, mrp: 12, purchase_price: 8, total_stock: 60, nearest_expiry: '2026-09-30', reorder_level: 10, status: 'active', category: 'Diabetes', unit: 'Strip', pack_size: 1 },
    { id: 'med-6', name: 'Loprin 75mg', generic_name: 'Aspirin', manufacturer: 'Reckitt', strength: '75mg', dosage_form: 'Tablet', sale_price: 3, mrp: 3, purchase_price: 2, total_stock: 80, nearest_expiry: '2027-03-31', reorder_level: 10, status: 'active', category: 'Cardiac', unit: 'Strip', pack_size: 1 }
  ];
  localStorage.setItem(medKey, JSON.stringify(meds));

  const sales = [];
  for (let i = 0; i < 10; i++) {
    const daysAgo = i * 3;
    const saleDate = new Date(Date.now() - daysAgo * 86400000);
    const medIdx = i % 6;
    const qty = 2 + (i % 3);
    const med = meds[medIdx];
    const subtotal = med.sale_price * qty;
    const discount = i === 5 ? subtotal * 0.3 : 0;
    sales.push({
      id: 'sale-' + i,
      invoice_number: 'INV-' + String(i + 1).padStart(3, '0'),
      items: [{ medicine_id: med.id, medicine_name: med.name, quantity: qty, unit_price: med.sale_price, discount: discount, total: subtotal - discount }],
      subtotal: subtotal,
      tax_amount: 0,
      discount_amount: discount,
      total_amount: subtotal - discount,
      payment_method: 'cash',
      payment_status: 'paid',
      sale_date: saleDate.toISOString(),
      seller_id: 'seller-' + ((i % 2) + 1),
      seller_name: i % 2 === 0 ? 'Ahmed' : 'Fatima'
    });
  }
  localStorage.setItem(salesKey, JSON.stringify(sales));

  localStorage.setItem(expensesKey, JSON.stringify([
    { id: 'exp-1', category: 'Rent', amount: 50000, date: new Date().toISOString(), description: 'Monthly rent' },
    { id: 'exp-2', category: 'Electricity', amount: 8000, date: new Date().toISOString(), description: 'Electricity bill' }
  ]));

  const invValue = inventory.reduce((s, i) => s + i.quantity * i.purchase_price, 0);
  const revenue = sales.reduce((s, sa) => s + sa.total_amount, 0);
  return JSON.stringify({
    account: acctId,
    meds: meds.length,
    inventoryBatches: inventory.length,
    sales: sales.length,
    sellers: 2,
    expenses: 2,
    inventoryValueAtCost: invValue,
    totalRevenue: revenue,
    salesBreakdown: sales.map(s => ({ inv: s.invoice_number, med: s.items[0].medicine_name, qty: s.items[0].quantity, unit: s.items[0].unit_price, disc: s.discount_amount, total: s.total_amount, seller: s.seller_name }))
  });
}
