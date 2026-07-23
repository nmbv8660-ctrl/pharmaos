#!/bin/bash
# Complete cloud-save verification test
set +e
cd /home/z/my-project

echo "============================================"
echo "CLOUD-SAVE VERIFICATION TEST"
echo "============================================"
echo ""

# Kill old server
pkill -9 -f "next" 2>/dev/null
pkill -9 -f "validate-env" 2>/dev/null
sleep 2
rm -rf .next
rm -f /home/z/my-project/dev-fix-test.log

echo "=== STEP 1: Verify db.ts fix is in place ==="
HASH=$(md5sum src/lib/db.ts | awk '{print $1}')
echo "db.ts hash: $HASH"
if grep -q "ensureCorrectDatabaseUrl" src/lib/db.ts; then
  echo "✅ db.ts contains the self-healing fix"
else
  echo "❌ db.ts fix NOT found"
  exit 1
fi
echo ""

echo "=== STEP 2: Start next dev DIRECTLY (bypassing validate-env.js) ==="
echo "OS env DATABASE_URL: $(env | grep DATABASE_URL)"
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-fix-test.log 2>&1 &
disown

echo "=== STEP 3: Wait for server ready ==="
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then
    echo "✅ Server ready after $((i*2))s"
    break
  fi
done
echo ""

echo "=== STEP 4: Create session token ==="
EXPIRES=$((($(date +%s) + 3600) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-test-cloud-save\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)
echo "Token created (expires in 1h)"
echo ""

echo "=== STEP 5: Bulk POST — save test medicine to Supabase ==="
RESULT=$(curl -s -w "\n---HTTP_CODE:%{http_code}" -X POST http://localhost:3000/api/pharma/data/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "medicines",
    "account_id": "acct-test-cloud-save",
    "items": [{
      "id": "med-cloud-test-001",
      "name": "Cloud Save Test Medicine",
      "brand": "CloudBrand",
      "manufacturer": "CloudMfg",
      "batch_no": "CLOUD-BATCH-001",
      "expiry_date": "2027-04-30",
      "cost_price": 50,
      "sale_price": 75,
      "quantity": 10,
      "category": "Tablet",
      "pack_size": 10,
      "created_at": "2026-07-23T00:00:00.000Z",
      "updated_at": "2026-07-23T00:00:00.000Z"
    }]
  }' 2>&1)
echo "POST Response: $RESULT"
echo ""

echo "=== STEP 6: Wait, then GET medicine back from Supabase ==="
sleep 3
GET_RESULT=$(curl -s -w "\n---HTTP_CODE:%{http_code}" "http://localhost:3000/api/pharma/data?type=medicines&account_id=acct-test-cloud-save" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo "GET Response (first 800 chars):"
echo "$GET_RESULT" | head -c 800
echo ""
echo ""

echo "=== STEP 7: Verify data is in Supabase ==="
if echo "$GET_RESULT" | grep -q "Cloud Save Test Medicine"; then
  echo "✅✅✅ DATA SAVED TO SUPABASE — 'Cloud Save Test Medicine' found in GET response!"
  echo "✅ Cloud sync is WORKING — data is NOT just in localStorage"
elif echo "$GET_RESULT" | grep -q "CLOUD-BATCH-001"; then
  echo "✅✅✅ DATA SAVED TO SUPABASE — batch CLOUD-BATCH-001 found!"
else
  echo "❌ Data NOT found in Supabase GET response"
  echo "GET HTTP code: $(echo "$GET_RESULT" | grep HTTP_CODE)"
fi
echo ""

echo "=== STEP 8: Check log for any Prisma/500 errors ==="
sleep 1
ERRORS=$(grep -iE "PrismaClient|500|Bulk save error|Error validating" /home/z/my-project/dev-fix-test.log | head -10)
if [ -z "$ERRORS" ]; then
  echo "✅ No Prisma errors, no 500 errors — fix is working!"
else
  echo "❌ Errors found:"
  echo "$ERRORS"
fi
echo ""

echo "=== STEP 9: Check db.ts fix message in log ==="
grep -i "recovered\|stale\|fallback\|db\]" /home/z/my-project/dev-fix-test.log | head -5
echo ""

echo "============================================"
echo "TEST COMPLETE"
echo "============================================"
