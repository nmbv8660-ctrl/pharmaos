#!/bin/bash
# ============================================================
# 3-WAY VERIFICATION: UI-Saved vs DB-Diff vs Formulary-Count
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "3-WAY VERIFICATION — 300-row CSV"
echo "============================================================"
echo ""

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-3way.log 2>&1 &
disown
for i in $(seq 1 30); do sleep 2; CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null); if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi; done

# Use Dev John account (has data)
ACCT_ID="acct-dev-john-0001"
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"$ACCT_ID\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

echo "=== STEP 1: BEFORE — Raw DB counts ==="
MED_BEFORE=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d.get('data',[])))")
INV_BEFORE=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d.get('data',[])))")
echo "  Medicine table: $MED_BEFORE records"
echo "  Inventory table: $INV_BEFORE records"
echo ""

# Generate 300-row CSV
echo "=== STEP 2: Generate 300-row CSV ==="
python3 -c "
import json, random
random.seed(42)
data = json.load(open('src/lib/pharma/medicines.json'))
sample = random.sample(data, 300)
print('name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size')
for i, m in enumerate(sample):
    name = m.get('name', f'Med{i}')
    rand = random.random()
    if rand < 0.85:
        cost = random.choice([50, 80, 100, 120, 150, 200])
        sale = cost + random.choice([20, 30, 50, 70])
        qty = random.choice([10, 20, 30, 50, 80, 100])
    else:
        cost = 0; sale = 0; qty = 0
    exp = random.choice(['Apr 2027', '2027-06-30', 'Jun 2028', 'May 2027'])
    print(f'{name},B,M,3WAY-{i+1:03d},{exp},{cost},{sale},{qty},Tablet,10')
" > /home/z/my-project/test-3way-300.csv
CSV_LINES=$(wc -l < /home/z/my-project/test-3way-300.csv)
echo "  CSV: $CSV_LINES lines (300 items + header)"
echo ""

# Login
echo "=== STEP 3: Login ==="
agent-browser open http://localhost:3000/ 2>&1 | tail -1
sleep 4
agent-browser eval "(function(){var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};var inp=document.querySelectorAll('input');setNativeValue(inp[0],'Dev John');setNativeValue(inp[1],'2462');return 'F';})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Continue'&&!b[i].disabled){b[i].click();return 'C';}}})()" 2>&1 | tail -1
sleep 4
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Owner')!==-1){b[i].click();return 'O';}}})()" 2>&1 | tail -1
sleep 2
agent-browser eval "(function(){var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};var inp=document.querySelectorAll('input');for(var i=0;i<inp.length;i++){if(inp[i].type==='password'){setNativeValue(inp[i],'Joai246265663');return 'P';}}})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Login as Owner')!==-1&&!b[i].disabled){b[i].click();return 'L';}}})()" 2>&1 | tail -1
sleep 6

# Navigate to bulk processor
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
sleep 3

echo "=== STEP 4: Upload 300-row CSV ==="
agent-browser eval "(function(){var csv=$(python3 -c "import json; print(json.dumps(open('/home/z/my-project/test-3way-300.csv').read()))");var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted';})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 8
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 30
agent-browser screenshot /home/z/my-project/3way-1-processed.png 2>&1 | tail -1

echo "=== STEP 5: UI COUNTS ==="
UI_COUNTS=$(agent-browser snapshot -i 2>&1)
echo "$UI_COUNTS" | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG|Needs Review" | head -10
echo ""

# Extract UI Saved number
UI_SAVED=$(echo "$UI_COUNTS" | grep -iE "SAVED|Saved" | grep -oE '[0-9]+' | head -1)
echo "  UI 'Saved' count: $UI_SAVED"
echo ""

sleep 15  # Wait for cloud sync

echo "=== STEP 6: AFTER — Raw DB counts ==="
MED_AFTER=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d.get('data',[])))")
INV_AFTER=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d.get('data',[])))")
echo "  Medicine table: $MED_AFTER records (before: $MED_BEFORE, diff: $((MED_AFTER - MED_BEFORE)))"
echo "  Inventory table: $INV_AFTER records (before: $INV_BEFORE, diff: $((INV_AFTER - INV_BEFORE)))"
echo ""

# Formulary count
echo "=== STEP 7: Formulary count ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Medicine Formulary'){b[i].click();return 'MF';}}})()" 2>&1 | tail -1
sleep 8
FORMULARY_TEXT=$(agent-browser eval "(function(){var b=document.body.innerText;var idx=b.indexOf('Total Medicines');if(idx!==-1)return b.substring(idx,idx+50);return 'not found';})()" 2>&1 | tail -1)
echo "  Formulary: $FORMULARY_TEXT"
FORMULARY_COUNT=$(echo "$FORMULARY_TEXT" | grep -oE '[0-9]+' | head -1)
echo ""

echo "============================================================"
echo "3-WAY COMPARISON TABLE"
echo "============================================================"
echo "| Metric                    | Count  |"
echo "|---------------------------|--------|"
echo "| UI 'Saved' count          | $UI_SAVED |"
echo "| DB Inventory diff (after-before) | $((INV_AFTER - INV_BEFORE)) |"
echo "| DB Medicine diff (after-before)  | $((MED_AFTER - MED_BEFORE)) |"
echo "| Formulary count (current) | $FORMULARY_COUNT |"
echo "============================================================"
echo ""

echo "=== STEP 8: Find 5 items that may be missing ==="
# Get all batch_numbers from CSV that should have been saved (valid items)
echo "--- Valid items from CSV (price>0, qty>0) ---"
python3 -c "
import csv
with open('/home/z/my-project/test-3way-300.csv') as f:
    reader = csv.DictReader(f)
    valid = [r for r in reader if int(r['sale_price'])>0 and int(r['quantity'])>0]
    print(f'Total valid items in CSV: {len(valid)}')
    # Pick 5 random ones
    import random
    random.seed(99)
    for r in random.sample(valid, 5):
        print(f'  name=\"{r[\"name\"]}\" batch={r[\"batch_no\"]} price={r[\"sale_price\"]} qty={r[\"quantity\"]}')
" > /tmp/valid_items.txt
cat /tmp/valid_items.txt
echo ""

# Check if these 5 are in DB
echo "--- Check these 5 in DB inventory ---"
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
# Get all medicine names in DB
db_names = set(i.get('medicine_name','') for i in items)
print(f'Total DB inventory records: {len(items)}')
print()
# Check 5 items
import csv
with open('/home/z/my-project/test-3way-300.csv') as f:
    reader = csv.DictReader(f)
    valid = [r for r in reader if int(r['sale_price'])>0 and int(r['quantity'])>0]
import random
random.seed(99)
for r in random.sample(valid, 5):
    name = r['name']
    # Check if name exists in DB (exact or fuzzy)
    found_exact = name in db_names
    found_partial = any(name.lower() in n.lower() or n.lower() in name.lower() for n in db_names)
    if found_exact:
        print(f'  ✅ \"{name}\" — EXACT match in DB')
    elif found_partial:
        matches = [n for n in db_names if name.lower() in n.lower() or n.lower() in name.lower()]
        print(f'  ⚠️  \"{name}\" — partial match: {matches[:2]}')
    else:
        print(f'  ❌ \"{name}\" — NOT in DB')
"
echo ""

echo "=== STEP 9: Server log errors ==="
ERR=$(grep -c " 500 " /home/z/my-project/dev-3way.log)
echo "500 count: $ERR"
grep -iE "error|Error|fail" /home/z/my-project/dev-3way.log | grep -v "Compiled\|compile\|warning\|Warning\|Deprecated\|telemetry\|log:" | tail -10
