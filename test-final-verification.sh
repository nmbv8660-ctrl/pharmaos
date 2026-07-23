#!/bin/bash
# ============================================================
# FINAL VERIFICATION — Point 8 (Edit & Add) + 300-row CSV upload
# All in one bash invocation to keep server alive
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "PART A: Point 8 — Edit & Add live proof"
echo "============================================================"
echo ""

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-final.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi
done
echo ""

# Helper: login
login() {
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
}

navigate_to_bulk() {
  agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
  sleep 3
  agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
  sleep 3
}

echo "=== Login ==="
login
echo "✅ Logged in"
echo ""

echo "=== Navigate to Bulk Processor ==="
navigate_to_bulk
echo "✅ On Bulk Processor"
echo ""

echo "=== STEP 1: Upload flagged item (price=0, will be flagged) ==="
echo "Original values: EditProofMed, price=0, stock=25, expiry=Apr 2027"
echo "Will EDIT to: price=199, stock=50, expiry=2028-08-31"
agent-browser eval "(function(){var csv='name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nEditProofMed,EditBrand,EditMfg,EP-001,Apr 2027,0,0,25,Tablet,10';var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted';})()" 2>&1 | tail -1
sleep 2
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 4
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/final-1-flagged.png 2>&1 | tail -1
echo "=== Results ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|Confirm & Add|Edit & Add|To Review" | head -5
echo ""

echo "=== STEP 2: Click 'Edit & Add' button ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Edit & Add'){b[i].click();return 'Clicked Edit & Add';}}return 'not found';})()" 2>&1 | tail -1
sleep 2
agent-browser screenshot /home/z/my-project/final-2-edit-form.png 2>&1 | tail -1
echo "=== Edit form visible? ==="
agent-browser snapshot -i 2>&1 | grep -iE "Name|Price|Stock|Expiry|Save Edit|Cancel" | head -8
echo ""

echo "=== STEP 3: Edit the values — price=199, stock=50, expiry=2028-08-31 ==="
# Fill the edit form inputs
agent-browser eval "(function(){
  var setNativeValue=function(element, value){
    var v=Object.getOwnPropertyDescriptor(element,'value').set;
    var p=Object.getPrototypeOf(element);
    var pv=Object.getOwnPropertyDescriptor(p,'value').set;
    if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}
    element.dispatchEvent(new Event('input',{bubbles:true}));
    element.dispatchEvent(new Event('change',{bubbles:true}));
  };
  // Find the edit form inputs (they're in the inline edit row)
  var editRow = null;
  var trs = document.querySelectorAll('tr');
  for (var i = 0; i < trs.length; i++) {
    if (trs[i].textContent.indexOf('Save Edit') !== -1) {
      editRow = trs[i];
      break;
    }
  }
  if (!editRow) return 'Edit row not found';
  var inputs = editRow.querySelectorAll('input');
  if (inputs.length < 4) return 'Not enough inputs: ' + inputs.length;
  // inputs[0]=name, [1]=price, [2]=stock, [3]=expiry
  setNativeValue(inputs[0], 'EditProofMed');  // keep name
  setNativeValue(inputs[1], '199');  // edited price
  setNativeValue(inputs[2], '50');   // edited stock
  setNativeValue(inputs[3], '2028-08-31');  // edited expiry
  return 'Edited: name=' + inputs[0].value + ' price=' + inputs[1].value + ' stock=' + inputs[2].value + ' expiry=' + inputs[3].value;
})()" 2>&1 | tail -1
sleep 2
agent-browser screenshot /home/z/my-project/final-3-edit-filled.png 2>&1 | tail -1
echo ""

echo "=== STEP 4: Click 'Save Edit' button ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Save Edit'&&!b[i].disabled){b[i].click();return 'Clicked Save Edit';}}return 'not found';})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/final-4-after-save.png 2>&1 | tail -1
echo "=== Success message? ==="
agent-browser snapshot -i 2>&1 | grep -iE "Edited & saved|✅|success" | head -3
echo ""

echo "=== STEP 5: DB query — verify EDITED values in inventory ==="
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)
echo "Original:  price=0, stock=25, expiry=Apr 2027"
echo "Edited:    price=199, stock=50, expiry=2028-08-31"
echo ""
echo "DB query result for EditProofMed:"
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    found = False
    for i in items:
        if 'EditProofMed' in (i.get('medicine_name') or ''):
            print(f\"  ✅ FOUND: name={i.get('medicine_name')} price={i.get('sale_price')} qty={i.get('quantity')} exp={i.get('expiry_date')}\")
            found = True
            # Verify values match EDITED (not original)
            if i.get('sale_price') == 199 and i.get('quantity') == 50 and '2028-08-31' in (i.get('expiry_date') or ''):
                print(f'  ✅✅✅ EDITED VALUES CONFIRMED — price=199, stock=50, expiry=2028-08-31')
            else:
                print(f'  ❌ Values do NOT match edited — got price={i.get(\"sale_price\")} qty={i.get(\"quantity\")} exp={i.get(\"expiry_date\")}')
    if not found:
        print('  ❌ EditProofMed NOT found in inventory')
except Exception as e:
    print(f'  Error: {e}')
"
echo ""

echo "============================================================"
echo "PART B: 300-row CSV upload test"
echo "============================================================"
echo ""

echo "=== Reset and paste 300-row CSV ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Reset'){b[i].click();return 'Reset';}}return 'no reset';})()" 2>&1 | tail -1
sleep 2

# Read the 300-row CSV and paste it
CSV_CONTENT=$(cat /home/z/my-project/test-300row.csv)
echo "CSV rows: $(echo "$CSV_CONTENT" | wc -l)"
# Paste via JS — escape backticks
agent-browser eval "(function(){
  var csv = $(python3 -c "
import json
with open('/home/z/my-project/test-300row.csv') as f:
    content = f.read()
print(json.dumps(content))
");
  var ta = document.querySelector('textarea');
  if (!ta) return 'no ta';
  var setNativeValue = function(element, value) {
    var v = Object.getOwnPropertyDescriptor(element, 'value').set;
    var p = Object.getPrototypeOf(element);
    var pv = Object.getOwnPropertyDescriptor(p, 'value').set;
    if (v && v !== pv) { pv.call(element, value); }
    else { v.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setNativeValue(ta, csv);
  return 'pasted, length=' + ta.value.length;
})()" 2>&1 | tail -1
sleep 3

echo "=== Parse Text ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/final-5-parsed-300.png 2>&1 | tail -1
echo "=== Parsed count ==="
agent-browser snapshot -i 2>&1 | grep -iE "rows parsed|items extracted" | head -3
echo ""

echo "=== Process Items ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 20  # 300 items take longer
agent-browser screenshot /home/z/my-project/final-6-processed-300.png 2>&1 | tail -1
echo "=== 5 COUNTS ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -10
echo ""

echo "=== Wait for cloud sync to complete ==="
sleep 10

echo "=== Check server log for 500 errors ==="
ERR=$(grep -c " 500 " /home/z/my-project/dev-final.log)
echo "500 count: $ERR"
echo ""

echo "=== Navigate to Medicine Formulary ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Medicine Formulary'){b[i].click();return 'MF';}}})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/final-7-formulary.png 2>&1 | tail -1
echo "=== Formulary count ==="
agent-browser snapshot -i 2>&1 | grep -iE "Total Medicines|medicines found" | head -3
echo ""

echo "=== Verify DB inventory count ==="
INV_COUNT=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(len(items))
except: print(0)
")
echo "Inventory records in DB: $INV_COUNT"
echo ""

echo "=== Pick 10 random medicines from the 300-row CSV and search in POS ==="
# Get 10 random medicine names from the CSV
NAMES=$(python3 -c "
import csv, random
random.seed(123)
with open('/home/z/my-project/test-300row.csv') as f:
    reader = csv.DictReader(f)
    rows = list(reader)
sample = random.sample(rows, 10)
for r in sample:
    print(r['name'])
")
echo "10 random medicines to search:"
echo "$NAMES"
echo ""

echo "=== Navigate to POS ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('POS Cashier')!==-1){b[i].click();return 'POS';}}})()" 2>&1 | tail -1
sleep 5
agent-browser screenshot /home/z/my-project/final-8-pos.png 2>&1 | tail -1

# Search each medicine
FOUND=0
NOTFOUND=0
echo ""
echo "=== Searching 10 medicines in POS ==="
echo "$NAMES" | while IFS= read -r NAME; do
  # Search
  agent-browser eval "(function(){
    var setNativeValue=function(element, value){
      var v=Object.getOwnPropertyDescriptor(element,'value').set;
      var p=Object.getPrototypeOf(element);
      var pv=Object.getOwnPropertyDescriptor(p,'value').set;
      if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}
      element.dispatchEvent(new Event('input',{bubbles:true}));
      element.dispatchEvent(new Event('change',{bubbles:true}));
    };
    var search=document.querySelector('input[placeholder*=\"Search by name\"]');
    if(search){setNativeValue(search,'$NAME');return 'searched';}
    return 'no search';
  })()" 2>&1 | tail -1
  sleep 2
  # Check if visible
  RESULT=$(agent-browser eval "(function(){
    var body=document.body.innerText;
    if(body.indexOf('$NAME')!==-1) return 'FOUND';
    return 'NOTFOUND';
  })()" 2>&1 | tail -1)
  echo "  $NAME: $RESULT"
done
echo ""

agent-browser screenshot /home/z/my-project/final-9-pos-search-results.png 2>&1 | tail -1
echo ""
echo "=== Final log check ==="
grep -iE " 500 |error|Error" /home/z/my-project/dev-final.log | grep -v "Compiled\|compile\|warning\|Warning\|Deprecated\|telemetry" | tail -10
echo ""
echo "=== File hashes ==="
md5sum src/lib/db.ts src/app/api/pharma/data/bulk/route.ts src/lib/pharma/review-queue.ts src/components/pharma/views/bulk-processor-view.tsx
echo ""
echo "============================================================"
echo "ALL TESTS COMPLETE"
echo "============================================================"
