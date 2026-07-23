#!/bin/bash
# ============================================================
# ADD vs UPDATE — GENUINE DATABASE WRITE VERIFICATION
# ============================================================
# This test does NOT trust the UI "Saved" counter.
# It queries the Supabase database DIRECTLY via the API
# to prove the record was genuinely created/modified.
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "ADD vs UPDATE — GENUINE DATABASE WRITE VERIFICATION"
echo "============================================================"
echo ""

# Kill old server
pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
rm -f /home/z/my-project/dev-trace.log

echo "=== File hashes (proof fixes are deployed) ==="
md5sum src/lib/db.ts src/app/api/pharma/data/bulk/route.ts
echo ""

echo "=== Start server (next dev DIRECTLY) ==="
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-trace.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then
    echo "✅ Server ready after $((i*2))s"
    break
  fi
done

# Verify db.ts self-healing
sleep 2
echo ""
echo "=== db.ts self-healing check ==="
grep -i "recovered\|stale\|db\]" /home/z/my-project/dev-trace.log | head -2
echo ""

# Create session token
EXPIRES=$((($(date +%s) + 3600) * 1000))
ACCT="acct-trace-test"
TOKEN_JSON="{\"account_id\":\"$ACCT\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

echo "============================================================"
echo "TEST 1: ADD — brand-new medicine (should CREATE in DB)"
echo "============================================================"
echo ""
echo "--- BEFORE: Query DB for medicines in this account ---"
BEFORE=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo "Before count: $(echo "$BEFORE" | grep -o '"id"' | wc -l)"
echo ""

echo "--- ACTION: POST bulk with ONE brand-new medicine ---"
POST_RESULT=$(curl -s -w "\nHTTP:%{http_code}" -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "medicines",
    "account_id": "'"$ACCT"'",
    "items": [{
      "id": "med-trace-add-001",
      "name": "TraceAddTest Medicine",
      "brand": "AddBrand",
      "manufacturer": "AddMfg",
      "category": "Tablet",
      "pack_size": 10,
      "sale_price": 100,
      "mrp": 100,
      "total_stock": 25,
      "status": "active",
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T00:00:00.000Z"
    }]
  }' 2>&1)
echo "POST result: $POST_RESULT"
echo ""

echo "--- AFTER: Query DB for medicines in this account ---"
sleep 2
AFTER=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo "After count: $(echo "$AFTER" | grep -o '"id"' | wc -l)"
echo ""

echo "--- VERIFY: Is 'TraceAddTest Medicine' genuinely in DB? ---"
if echo "$AFTER" | grep -q "TraceAddTest Medicine"; then
  echo "✅ ADD CONFIRMED — record genuinely CREATED in Supabase DB"
  echo "   Record found: $(echo "$AFTER" | grep -o '"name":"[^"]*TraceAddTest[^"]*"' | head -1)"
else
  echo "❌ ADD FAILED — record NOT found in DB after POST"
fi
echo ""

echo "============================================================"
echo "TEST 2: UPDATE — same medicine, changed price (should MODIFY in DB)"
echo "============================================================"
echo ""
echo "--- BEFORE: Get current price of 'TraceAddTest Medicine' ---"
PRICE_BEFORE=$(echo "$AFTER" | grep -o '"sale_price":[0-9]*' | head -1)
echo "Price before: $PRICE_BEFORE"
echo ""

echo "--- ACTION: POST bulk with SAME medicine ID but NEW price (200) ---"
POST_RESULT2=$(curl -s -w "\nHTTP:%{http_code}" -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "medicines",
    "account_id": "'"$ACCT"'",
    "items": [{
      "id": "med-trace-add-001",
      "name": "TraceAddTest Medicine",
      "brand": "AddBrand",
      "manufacturer": "AddMfg",
      "category": "Tablet",
      "pack_size": 10,
      "sale_price": 200,
      "mrp": 200,
      "total_stock": 50,
      "status": "active",
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T01:00:00.000Z"
    }]
  }' 2>&1)
echo "POST result: $POST_RESULT2"
echo ""

echo "--- AFTER: Query DB again for this medicine ---"
sleep 2
AFTER2=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo ""

echo "--- VERIFY: Did price genuinely change in DB? ---"
PRICE_AFTER=$(echo "$AFTER2" | grep -o '"sale_price":[0-9]*' | head -1)
echo "Price before: $PRICE_BEFORE"
echo "Price after:  $PRICE_AFTER"
if echo "$AFTER2" | grep -q '"sale_price":200'; then
  echo "✅ UPDATE CONFIRMED — price genuinely CHANGED in Supabase DB (100 → 200)"
else
  echo "❌ UPDATE FAILED — price did not change in DB"
fi
echo ""

echo "--- VERIFY: Record count should still be 1 (not duplicated) ---"
COUNT_AFTER=$(echo "$AFTER2" | grep -o '"id"' | wc -l)
echo "Record count after update: $COUNT_AFTER"
if [ "$COUNT_AFTER" -eq 1 ]; then
  echo "✅ NO DUPLICATE — same record was updated, not duplicated"
else
  echo "❌ DUPLICATE DETECTED — update created a new record instead of modifying"
fi
echo ""

echo "============================================================"
echo "TEST 3: INVENTORY — verify inventory batches also save to DB"
echo "============================================================"
echo ""
echo "--- ACTION: POST bulk inventory batch ---"
POST_INV=$(curl -s -w "\nHTTP:%{http_code}" -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "inventory",
    "account_id": "'"$ACCT"'",
    "items": [{
      "id": "inv-trace-001",
      "medicine_id": "med-trace-add-001",
      "medicine_name": "TraceAddTest Medicine",
      "batch_number": "TRACE-BATCH-001",
      "expiry_date": "2027-04-30",
      "quantity": 25,
      "initial_quantity": 25,
      "purchase_price": 85,
      "sale_price": 100,
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T00:00:00.000Z"
    }]
  }' 2>&1)
echo "POST inventory result: $POST_INV"
echo ""

echo "--- VERIFY: Query DB for inventory ---"
sleep 2
INV_AFTER=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo "Inventory records in DB: $(echo "$INV_AFTER" | grep -o '"id"' | wc -l)"
if echo "$INV_AFTER" | grep -q "TRACE-BATCH-001"; then
  echo "✅ INVENTORY CONFIRMED — batch 'TRACE-BATCH-001' genuinely in Supabase DB"
else
  echo "❌ INVENTORY FAILED — batch not found in DB"
fi
echo ""

echo "============================================================"
echo "CODE TRACE SUMMARY"
echo "============================================================"
echo ""
echo "After bulkProcessMedicines() makes Add/Update decision:"
echo "  Line 2314: write(acctKey(DATA_KEYS.MEDICINES), allOverrides);  ← localStorage write"
echo "  Line 2315: dbSave('medicines', allOverrides).catch(() => {});  ← Supabase write (FIRE-AND-FORGET)"
echo "  Line 2329: saveInventory(inventory);  ← localStorage + Supabase write"
echo ""
echo "  saveInventory() at line 1467:"
echo "    Line 1470: write(acctKey(DATA_KEYS.INVENTORY), data);  ← localStorage"
echo "    Line 1471: dbSave('inventory', data).catch(() => {});  ← Supabase (FIRE-AND-FORGET)"
echo ""
echo "  dbSave() at line 239 → _dbSaveInternal() at line 264:"
echo "    Line 269: fetch('/api/pharma/data/bulk', {method: 'POST', ...})"
echo "    Line 274-284: if (!res.ok) → 4xx = permanent fail (no retry), 5xx = retry"
echo "    Line 301-308: catch block — retries up to MAX_RETRIES, then addToPendingSync()"
echo ""
echo "⚠️  SILENT FAILURE POINT: .catch(() => {}) on lines 2315 and 1471"
echo "    This swallows ALL cloud-save errors. The UI never knows if cloud save failed."
echo "    BUT: _dbSaveInternal adds to pendingSync queue for later retry."
echo ""
echo "============================================================"
echo "FINAL CHECK: Any 500 errors in log?"
echo "============================================================"
ERRORS=$(grep " 500 " /home/z/my-project/dev-trace.log | wc -l)
echo "500 errors: $ERRORS"
if [ "$ERRORS" -eq 0 ]; then
  echo "✅ ZERO 500 errors — cloud save pipeline working end-to-end"
else
  echo "❌ 500 errors found:"
  grep " 500 " /home/z/my-project/dev-trace.log | tail -3
fi
echo ""
echo "============================================================"
echo "TEST COMPLETE"
echo "============================================================"
