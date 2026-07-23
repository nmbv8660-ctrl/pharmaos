#!/bin/bash
# ============================================================
# COMPLETE FINAL VERIFICATION — All in ONE bash command
# Part A: Edit & Add proof
# Part B: 300-row CSV upload + counts + Formulary + POS search
# ============================================================
set +e
cd /home/z/my-project

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-complete.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi
done

# Session token for DB queries (will be reused throughout)
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

# Helper: login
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
echo "✅ Logged in"

# Navigate to Bulk Processor
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
sleep 3

echo ""
echo "============================================================"
echo "PART A: Edit & Add — Live Proof"
echo "============================================================"
echo "Original: ZZ-EditTest-Med, price=0, stock=25, expiry=Apr 2027"
echo "Will EDIT to: price=199, stock=50, expiry=2028-08-31"
echo ""

# Upload flagged item
agent-browser eval "(function(){var csv='name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nZZ-EditTest-Med,EditBrand,EditMfg,EP-001,Apr 2027,0,0,25,Tablet,10';var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted';})()" 2>&1 | tail -1
sleep 2
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 4
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 8
echo "=== Counts ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED" | head -3

# Click Edit & Add
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Edit & Add'){b[i].click();return 'Clicked Edit & Add';}}return 'not found';})()" 2>&1 | tail -1
sleep 2

# Fill edit form
agent-browser eval "(function(){var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};var trs=document.querySelectorAll('tr');var editRow=null;for(var i=0;i<trs.length;i++){if(trs[i].textContent.indexOf('Save Edit')!==-1){editRow=trs[i];break;}}if(!editRow)return 'Edit row not found';var inputs=editRow.querySelectorAll('input');if(inputs.length<4)return 'Not enough inputs: '+inputs.length;setNativeValue(inputs[0],'ZZ-EditTest-Med');setNativeValue(inputs[1],'199');setNativeValue(inputs[2],'50');setNativeValue(inputs[3],'2028-08-31');return 'Edited: price=199 stock=50 expiry=2028-08-31';})()" 2>&1 | tail -1
sleep 2

# Click Save Edit
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Save Edit'&&!b[i].disabled){b[i].click();return 'Clicked Save Edit';}}return 'not found';})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/complete-1-edit-add.png 2>&1 | tail -1
echo "=== After Save Edit ==="
agent-browser snapshot -i 2>&1 | grep -iE "Edited & saved|✅" | head -3

# Verify DB
echo ""
echo "=== DB QUERY: Verify EDITED values ==="
echo "Original: price=0, stock=25, expiry=Apr 2027"
echo "Edited:   price=199, stock=50, expiry=2028-08-31"
echo ""
curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    for m in items:
        if 'ZZ-EditTest' in (m.get('name') or '') or 'EditTest' in (m.get('name') or ''):
            print(f'  Medicine: name={m.get(\"name\")} sale_price={m.get(\"sale_price\")} total_stock={m.get(\"total_stock\")} nearest_exp={m.get(\"nearest_expiry\")}')
except: pass
"
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    for i in items:
        if 'ZZ-EditTest' in (i.get('medicine_name') or '') or 'EditTest' in (i.get('medicine_name') or ''):
            print(f'  Inventory: med={i.get(\"medicine_name\")} price={i.get(\"sale_price\")} qty={i.get(\"quantity\")} exp={i.get(\"expiry_date\")}')
            if i.get('sale_price') == 199 and i.get('quantity') == 50 and '2028-08-31' in (i.get('expiry_date') or ''):
                print(f'  ✅✅✅ EDITED VALUES CONFIRMED — price=199, stock=50, expiry=2028-08-31')
            else:
                print(f'  Values: price={i.get(\"sale_price\")} qty={i.get(\"quantity\")} exp={i.get(\"expiry_date\")}')
except Exception as e: print(f'Error: {e}')
"
echo ""

echo ""
echo "============================================================"
echo "PART B: 300-row CSV Upload"
echo "============================================================"
echo ""

# Reset
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Reset'){b[i].click();return 'Reset';}}return 'no reset';})()" 2>&1 | tail -1
sleep 2

# Paste 300-row CSV
echo "=== Paste 300-row CSV ==="
agent-browser eval "(function(){var csv=$(python3 -c "import json; print(json.dumps(open('/home/z/my-project/test-300row.csv').read()))");var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted len='+ta.value.length;})()" 2>&1 | tail -1
sleep 3

echo "=== Parse ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 8

echo "=== Process ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 30
agent-browser screenshot /home/z/my-project/complete-2-300row-processed.png 2>&1 | tail -1

echo "=== 5 COUNTS ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -8
echo ""

sleep 10  # wait for cloud sync

echo "=== DB inventory count ==="
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(f'Total inventory records in DB: {len(items)}')
    # Count unique medicine names
    names = set(i.get('medicine_name','') for i in items)
    print(f'Unique medicine names: {len(names)}')
except Exception as e: print(f'Error: {e}')
"
echo ""

echo "=== Navigate to Formulary ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Medicine Formulary'){b[i].click();return 'MF';}}})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/complete-3-formulary.png 2>&1 | tail -1
echo "=== Formulary stats ==="
agent-browser snapshot -i 2>&1 | grep -iE "Total Medicines|Stock Value" | head -3
echo ""

echo "=== POS: Search 10 random medicines ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('POS Cashier')!==-1){b[i].click();return 'POS';}}})()" 2>&1 | tail -1
sleep 5

# Get 10 random medicine names from CSV
NAMES=$(python3 -c "
import csv, random
random.seed(999)
with open('/home/z/my-project/test-300row.csv') as f:
    reader = csv.DictReader(f)
    rows = list(reader)
# Only clean items (price > 0 and qty > 0)
clean = [r for r in rows if int(r['sale_price']) > 0 and int(r['quantity']) > 0]
sample = random.sample(clean, 10)
for r in sample:
    print(r['name'])
")
echo "10 random medicines to search:"
echo "$NAMES"
echo ""

echo "=== Search results ==="
echo "$NAMES" | while IFS= read -r NAME; do
  agent-browser eval "(function(){var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};var search=document.querySelector('input[placeholder*=\"Search by name\"]');if(search){setNativeValue(search,'$NAME');return 'ok';}return 'no search';})()" 2>&1 | tail -1
  sleep 1
  RESULT=$(agent-browser eval "(function(){var body=document.body.innerText;if(body.indexOf('$NAME')!==-1)return '✅ FOUND';return '❌ NOT FOUND';})()" 2>&1 | tail -1)
  echo "  $NAME: $RESULT"
done
echo ""

agent-browser screenshot /home/z/my-project/complete-4-pos-search.png 2>&1 | tail -1

echo "=== Final error check ==="
ERR=$(grep -c " 500 " /home/z/my-project/dev-complete.log)
echo "500 count: $ERR"
if [ "$ERR" -gt 0 ]; then
  grep " 500 " /home/z/my-project/dev-complete.log | tail -3
fi
echo ""
echo "=== Screenshots ==="
ls -la /home/z/my-project/complete-*.png 2>/dev/null
echo ""
echo "=== File hashes ==="
md5sum src/lib/db.ts src/app/api/pharma/data/bulk/route.ts src/lib/pharma/review-queue.ts src/components/pharma/views/bulk-processor-view.tsx
echo ""
echo "============================================================"
echo "ALL TESTS COMPLETE"
echo "============================================================"
