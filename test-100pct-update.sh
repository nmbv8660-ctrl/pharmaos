#!/bin/bash
# ============================================================
# 100% UPDATE COVERAGE TEST
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "100% UPDATE COVERAGE — Full CSV + Formulary Search"
echo "============================================================"
echo ""

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-full.log 2>&1 &
disown
for i in $(seq 1 30); do sleep 2; CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null); if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi; done

ACCT_ID="acct-dev-john-0001"
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"$ACCT_ID\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

echo "=== STEP 1: Check current branch mode ==="
# Login first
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

echo "=== Check active branch ==="
agent-browser eval "(function(){return 'active_branch='+window.localStorage.getItem('po_active_branch');})()" 2>&1 | tail -1
echo ""

# Generate 300-row CSV
echo "=== STEP 2: Generate 300-row CSV ==="
python3 -c "
import json, random
random.seed(2025)
data = json.load(open('src/lib/pharma/medicines.json'))
sample = random.sample(data, 300)
print('name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size')
for i, m in enumerate(sample):
    name = m.get('name', f'Med{i}')
    cost = random.choice([50, 80, 100, 120, 150, 200])
    sale = cost + random.choice([20, 30, 50, 70])
    qty = random.choice([10, 20, 30, 50, 80, 100])
    exp = random.choice(['Apr 2027', '2027-06-30', 'Jun 2028'])
    print(f'{name},B,M,FULL-{i+1:03d},{exp},{cost},{sale},{qty},Tablet,10')
" > /home/z/my-project/test-full-300.csv
echo "  CSV: 300 items"
echo ""

# Navigate to bulk processor
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
sleep 3

echo "=== STEP 3: Upload + Process ==="
agent-browser eval "(function(){var csv=$(python3 -c "import json; print(json.dumps(open('/home/z/my-project/test-full-300.csv').read()))");var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted';})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 8
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 30
agent-browser screenshot /home/z/my-project/full-1-processed.png 2>&1 | tail -1

echo "=== COUNTS ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -8
echo ""

sleep 15  # cloud sync

echo "=== STEP 4: Extract ALL Update items from Upload History ==="
# Click View Results on the latest upload history entry
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='View Results'){b[i].click();return 'view results';}}return 'no view results';})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/full-2-history-results.png 2>&1 | tail -1

# Extract all UPDATE item names from the history table
echo "--- Extracting all UPDATE items from history table ---"
# Paginate through all items and collect UPDATE ones
ALL_UPDATE_NAMES=""
PAGE=0
while true; do
  # Get items on current page
  PAGE_NAMES=$(agent-browser eval "(function(){
    var rows=document.querySelectorAll('tr');
    var names=[];
    for(var i=0;i<rows.length;i++){
      var cells=rows[i].querySelectorAll('td');
      if(cells.length>=5){
        var name=cells[1]?cells[1].textContent.trim():'';
        var match=cells[4]?cells[4].textContent.trim():'';
        if(match.indexOf('UPD')!==-1 && name && name !== '—' && name.indexOf('missing')===-1){
          names.push(name);
        }
      }
    }
    return names.join('\\n');
  })()" 2>&1 | tail -1)
  if [ -n "$PAGE_NAMES" ] && [ "$PAGE_NAMES" != "" ]; then
    ALL_UPDATE_NAMES="$ALL_UPDATE_NAMES
$PAGE_NAMES"
  fi
  # Try to go to next page
  NEXT_RESULT=$(agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Next →'&&!b[i].disabled){b[i].click();return 'next';}}return 'no next';})()" 2>&1 | tail -1)
  if [ "$NEXT_RESULT" = "no next" ]; then
    echo "  Page $PAGE: no more pages"
    break
  fi
  PAGE=$((PAGE+1))
  sleep 2
  if [ $PAGE -gt 20 ]; then break; fi
done

# Save all UPDATE names
echo "$ALL_UPDATE_NAMES" | grep -v '^$' | sort -u > /tmp/all_update_names.txt
UPDATE_COUNT=$(wc -l < /tmp/all_update_names.txt)
echo "  Total UPDATE items found in history: $UPDATE_COUNT"
echo ""
echo "=== Sample of UPDATE items ==="
head -10 /tmp/all_update_names.txt
echo "..."

echo ""
echo "=== STEP 5: Search EACH Update item in Formulary ==="
# Go to Formulary
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Medicine Formulary'){b[i].click();return 'MF';}}})()" 2>&1 | tail -1
sleep 6

FOUND_COUNT=0
NOTFOUND_COUNT=0
NOTFOUND_LIST=""
TOTAL=0
while IFS= read -r NAME; do
  if [ -z "$NAME" ]; then continue; fi
  TOTAL=$((TOTAL+1))
  # Search
  agent-browser eval "(function(){var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};var s=document.querySelector('input[placeholder*=\"Search\"]');if(s){setNativeValue(s,'$NAME');}})()" > /dev/null 2>&1
  sleep 1
  RESULT=$(agent-browser eval "(function(){var body=document.body.innerText;if(body.indexOf('$NAME')!==-1)return 'FOUND';return 'NOT FOUND';})()" 2>&1 | tail -1 | tr -d '"')
  if [ "$RESULT" = "FOUND" ]; then
    FOUND_COUNT=$((FOUND_COUNT+1))
  else
    NOTFOUND_COUNT=$((NOTFOUND_COUNT+1))
    NOTFOUND_LIST="$NOTFOUND_LIST$NAME
"
  fi
  # Progress every 50
  if [ $((TOTAL % 50)) -eq 0 ]; then
    echo "  Progress: $TOTAL/$UPDATE_COUNT checked — Found: $FOUND_COUNT, Not Found: $NOTFOUND_COUNT"
  fi
done < /tmp/all_update_names.txt

echo ""
echo "============================================================"
echo "STEP 5 RESULTS — Formulary Search Coverage"
echo "============================================================"
echo "  Total UPDATE items: $TOTAL"
echo "  Found in Formulary: $FOUND_COUNT"
echo "  NOT found: $NOTFOUND_COUNT"
echo ""
if [ $NOTFOUND_COUNT -gt 0 ]; then
  echo "=== NOT-FOUND items list ==="
  echo "$NOTFOUND_LIST" | grep -v '^$'
  echo ""
  echo "=== STEP 6: Check NOT-FOUND items in DB (raw query) ==="
  echo "$NOTFOUND_LIST" | grep -v '^$' | head -10 | while IFS= read -r NAME; do
    echo "--- $NAME ---"
    # Check in inventory
    INV_CHECK=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
found = [i for i in items if '$NAME' == i.get('medicine_name','')]
if found:
    for f in found:
        print(f'  DB-INV: qty={f.get(\"quantity\")} exp={f.get(\"expiry_date\")} branch_id={f.get(\"branch_id\",\"NULL\")} batch={f.get(\"batch_number\")}')
else:
    print('  DB-INV: NOT FOUND')
")
    echo "$INV_CHECK"
    # Check in medicines
    MED_CHECK=$(curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT_ID" -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
found = [m for m in items if '$NAME' == m.get('name','')]
if found:
    for f in found:
        print(f'  DB-MED: id={f.get(\"id\")} total_stock={f.get(\"total_stock\")} sale_price={f.get(\"sale_price\")}')
else:
    print('  DB-MED: NOT FOUND')
")
    echo "$MED_CHECK"
  done
fi

echo ""
echo "=== Check active branch in browser ==="
agent-browser eval "(function(){return 'active_branch='+window.localStorage.getItem('po_active_branch')+' branch_filter='+window.localStorage.getItem('po_branch_filter');})()" 2>&1 | tail -1

echo ""
echo "=== Errors ==="
ERR=$(grep -c " 500 " /home/z/my-project/dev-full.log)
echo "500 count: $ERR"
