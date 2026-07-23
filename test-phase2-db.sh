#!/bin/bash
# ============================================================
# PHASE 2: Live verification of EXISTING bulk processor behavior
# Tests 3 scenarios with DIRECT DB queries (no UI trust):
#   1. NEW item — should CREATE in DB
#   2. UPDATE (simple) — same expiry+price → quantity add to existing batch
#   3. 2-BATCH — different expiry → 2 separate batch records
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "PHASE 2: EXISTING CODE — DIRECT DB VERIFICATION"
echo "============================================================"
echo ""

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
rm -f /home/z/my-project/dev-phase2.log

echo "=== File hashes (proof of deployed fixes) ==="
md5sum src/lib/db.ts src/app/api/pharma/data/bulk/route.ts src/lib/pharma/date-utils.ts src/lib/pharma/bulk-processor.ts src/lib/pharma/store.ts
echo ""

# Start server directly (proves db.ts self-heals env)
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-phase2.log 2>&1 &
disown
echo "Server starting..."
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then
    echo "✅ Server ready after $((i*2))s"
    break
  fi
done
echo ""

# Verify self-healing
grep -i "recovered\|stale\|db\]" /home/z/my-project/dev-phase2.log | head -2
echo ""

# Session token
EXPIRES=$((($(date +%s) + 7200) * 1000))
ACCT="acct-phase2-test"
TOKEN_JSON="{\"account_id\":\"$ACCT\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

# Helper: query DB for medicines + inventory
query_db() {
  local label="$1"
  echo "--- DB Query: $label ---"
  MEDS=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT" \
    -H "Authorization: Bearer $TOKEN" 2>&1)
  INV=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT" \
    -H "Authorization: Bearer $TOKEN" 2>&1)
  echo "Medicines count: $(echo "$MEDS" | grep -o '"id"' | wc -l)"
  echo "Inventory batches: $(echo "$INV" | grep -o '"id"' | wc -l)"
  echo "Inventory detail:"
  echo "$INV" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    for i in d.get('data', []):
        print(f\"  batch_id={i.get('id')} med={i.get('medicine_name')} qty={i.get('quantity')} exp={i.get('expiry_date')} price={i.get('sale_price')}\")
except Exception as e:
    print(f'parse error: {e}')
" 2>&1
  echo ""
}

echo "============================================================"
echo "SCENARIO 1: NEW item — should CREATE new medicine + new batch"
echo "============================================================"
query_db "BEFORE Scenario 1"

echo "--- ACTION: Upload brand-new medicine 'TestNewMed-A' ---"
curl -s -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "inventory",
    "account_id": "'"$ACCT"'",
    "items": [{
      "id": "inv-p2-new-1",
      "medicine_id": "med-p2-new-1",
      "medicine_name": "TestNewMed-A",
      "batch_number": "P2-BATCH-001",
      "expiry_date": "2027-04-30",
      "quantity": 50,
      "initial_quantity": 50,
      "purchase_price": 40,
      "sale_price": 60,
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T00:00:00.000Z"
    }]
  }' 2>&1 | head -c 200
echo ""
curl -s -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "medicines",
    "account_id": "'"$ACCT"'",
    "items": [{
      "id": "med-p2-new-1",
      "name": "TestNewMed-A",
      "brand": "BrandA",
      "category": "Tablet",
      "pack_size": 10,
      "sale_price": 60,
      "mrp": 60,
      "total_stock": 50,
      "status": "active",
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T00:00:00.000Z"
    }]
  }' 2>&1 | head -c 200
echo ""
sleep 2

query_db "AFTER Scenario 1 (NEW item)"

echo "============================================================"
echo "SCENARIO 2: UPDATE (simple) — same expiry+price, +30 qty"
echo "============================================================"
echo "Expected: existing batch P2-BATCH-001 quantity should go 50 → 80"
echo "(Note: this tests the BULK API directly. The in-memory merge logic"
echo "happens client-side in bulkProcessMedicines — we test that via browser later.)"
echo ""
echo "--- ACTION: POST inventory with SAME batch ID, quantity 80 ---"
curl -s -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "inventory",
    "account_id": "'"$ACCT"'",
    "items": [{
      "id": "inv-p2-new-1",
      "medicine_id": "med-p2-new-1",
      "medicine_name": "TestNewMed-A",
      "batch_number": "P2-BATCH-001",
      "expiry_date": "2027-04-30",
      "quantity": 80,
      "initial_quantity": 80,
      "purchase_price": 40,
      "sale_price": 60,
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T01:00:00.000Z"
    }]
  }' 2>&1 | head -c 200
echo ""
sleep 2

query_db "AFTER Scenario 2 (UPDATE simple — qty should be 80, NOT 50+80=130)"

echo "============================================================"
echo "SCENARIO 3: 2-BATCH — different expiry → 2 separate batches"
echo "============================================================"
echo "Expected: 2 inventory records for TestNewMed-A —"
echo "  Batch 1: exp=2027-04-30, qty=80 (old)"
echo "  Batch 2: exp=2028-06-30, qty=40 (new)"
echo ""
echo "--- ACTION: POST new inventory with DIFFERENT expiry ---"
curl -s -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "inventory",
    "account_id": "'"$ACCT"'",
    "items": [
      {
        "id": "inv-p2-new-1",
        "medicine_id": "med-p2-new-1",
        "medicine_name": "TestNewMed-A",
        "batch_number": "P2-BATCH-001",
        "expiry_date": "2027-04-30",
        "quantity": 80,
        "initial_quantity": 80,
        "purchase_price": 40,
        "sale_price": 60,
        "created_at": "2026-07-23T00:00:00.000Z",
        "updated_at": "2026-07-23T00:00:00.000Z"
      },
      {
        "id": "inv-p2-new-2",
        "medicine_id": "med-p2-new-1",
        "medicine_name": "TestNewMed-A",
        "batch_number": "P2-BATCH-002",
        "expiry_date": "2028-06-30",
        "quantity": 40,
        "initial_quantity": 40,
        "purchase_price": 45,
        "sale_price": 65,
        "created_at": "2026-07-23T00:00:00.000Z",
        "updated_at": "2026-07-23T00:00:00.000Z"
      }
    ]
  }' 2>&1 | head -c 200
echo ""
sleep 2

query_db "AFTER Scenario 3 (should have 2 separate batch records)"

echo "============================================================"
echo "FINAL CHECK: 500 errors in log"
echo "============================================================"
ERR_COUNT=$(grep " 500 " /home/z/my-project/dev-phase2.log | wc -l)
echo "500 error count: $ERR_COUNT"
if [ "$ERR_COUNT" -eq 0 ]; then
  echo "✅ ZERO 500 errors"
else
  grep " 500 " /home/z/my-project/dev-phase2.log | tail -3
fi
echo ""
echo "============================================================"
echo "PHASE 2 COMPLETE"
echo "============================================================"
