#!/bin/bash
# ============================================================
# 10-ITEM UPDATE TEST — Per-item DB before/after trace
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "10-ITEM UPDATE TEST — Per-item DB trace"
echo "============================================================"
echo ""

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-10test.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi
done

EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

# The 10 medicine names we'll upload
NAMES=("Arnil" "Artifen" "Advacort Ointment" "AV-Sartan 10 mg/ 160 mg" "Aidra" "Acabel" "Atcam" "Apranax" "Aproxen DS" "Axicam")

echo "=== STEP 1: BEFORE — Check DB for each medicine ==="
echo ""
for name in "${NAMES[@]}"; do
  # Query inventory for this medicine
  INV_BEFORE=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
    -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    count = 0
    for i in items:
        if '$name' == i.get('medicine_name',''):
            count += 1
    print(count)
except: print(0)
")
  echo "  \"$name\": $INV_BEFORE inventory batches BEFORE"
done
echo ""

# Login
echo "=== STEP 2: Login ==="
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

echo ""
echo "=== STEP 3: Upload 10-item CSV (all should be UPDATE) ==="
CSV_DATA='name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size
Arnil,TestBrand,TestMfg,UPD-10TEST-001,Apr 2027,80,100,25,Tablet,10
Artifen,TestBrand,TestMfg,UPD-10TEST-002,Apr 2027,80,100,25,Tablet,10
Advacort Ointment,TestBrand,TestMfg,UPD-10TEST-003,Apr 2027,80,100,25,Tablet,10
AV-Sartan 10 mg/ 160 mg,TestBrand,TestMfg,UPD-10TEST-004,Apr 2027,80,100,25,Tablet,10
Aidra,TestBrand,TestMfg,UPD-10TEST-005,Apr 2027,80,100,25,Tablet,10
Acabel,TestBrand,TestMfg,UPD-10TEST-006,Apr 2027,80,100,25,Tablet,10
Atcam,TestBrand,TestMfg,UPD-10TEST-007,Apr 2027,80,100,25,Tablet,10
Apranax,TestBrand,TestMfg,UPD-10TEST-008,Apr 2027,80,100,25,Tablet,10
Aproxen DS,TestBrand,TestMfg,UPD-10TEST-009,Apr 2027,80,100,25,Tablet,10
Axicam,TestBrand,TestMfg,UPD-10TEST-010,Apr 2027,80,100,25,Tablet,10'

agent-browser eval "(function(){var csv=$(python3 -c "import json; print(json.dumps('''$CSV_DATA'''))");var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted len='+ta.value.length;})()" 2>&1 | tail -1
sleep 2

echo "=== Parse ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 5

echo "=== Process ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 12

echo ""
echo "=== STEP 4: COUNTS ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -8
echo ""

echo "=== Wait for cloud sync ==="
sleep 10

echo ""
echo "=== STEP 5: AFTER — Per-item DB check ==="
echo ""
SUCCESS=0
FAILED=0
for name in "${NAMES[@]}"; do
  INV_AFTER=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
    -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    count = 0
    latest = None
    for i in items:
        if '$name' == i.get('medicine_name',''):
            count += 1
            # Check if this is a recent batch (Apr 2027)
            if '2027-04' in (i.get('expiry_date') or ''):
                latest = i
    if latest:
        print(f'{count}|YES|qty={latest.get(\"quantity\")} exp={latest.get(\"expiry_date\")} batch={latest.get(\"batch_number\")}')
    else:
        print(f'{count}|NO|no Apr-2027 batch')
except Exception as e:
    print(f'0|ERR|{e}')
")
  BATCHES=$(echo "$INV_AFTER" | cut -d'|' -f1)
  SAVED=$(echo "$INV_AFTER" | cut -d'|' -f2)
  DETAIL=$(echo "$INV_AFTER" | cut -d'|' -f3)
  if [ "$SAVED" = "YES" ]; then
    echo "  ✅ \"$name\": saved (batches=$BATCHES, $DETAIL)"
    SUCCESS=$((SUCCESS+1))
  else
    echo "  ❌ \"$name\": NOT saved (batches=$BATCHES, $DETAIL)"
    FAILED=$((FAILED+1))
  fi
done

echo ""
echo "============================================================"
echo "RESULTS: $SUCCESS/10 saved, $FAILED failed"
echo "============================================================"
echo ""
echo "=== Server log errors ==="
grep -iE " 500 |error|Error" /home/z/my-project/dev-10test.log | grep -v "Compiled\|compile\|warning\|Warning\|Deprecated\|telemetry" | tail -10
ERR=$(grep -c " 500 " /home/z/my-project/dev-10test.log)
echo "500 count: $ERR"
