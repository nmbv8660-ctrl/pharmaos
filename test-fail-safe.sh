#!/bin/bash
# ============================================================
# FAIL-SAFE TEST — 1 invalid + 9 valid items
# Question: Does 1 failure block the other 9?
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "FAIL-SAFE TEST — 1 invalid (price=0) + 9 valid UPDATE items"
echo "============================================================"
echo ""

pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-failsafe.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi
done

EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

# 9 valid + 1 invalid (price=0 — will be flagged)
NAMES=("Arnil" "Artifen" "Advacort Ointment" "Aidra" "Acabel" "Atcam" "Apranax" "Aproxen DS" "Axicam")

echo "=== BEFORE: Check DB ==="
TOTAL_BEFORE=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
print(len(d.get('data', [])))
")
echo "  Total inventory before: $TOTAL_BEFORE"
echo ""

# Login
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

agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
sleep 3

echo "=== Upload mixed CSV: 1 invalid (price=0) + 9 valid ==="
CSV_DATA='name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size
Arnil,B1,M1,FS-001,Apr 2027,80,100,25,Tablet,10
Artifen,B2,M2,FS-002,Apr 2027,80,100,25,Tablet,10
INVALID-ITEM-ZERO-PRICE,B3,M3,FS-INVALID,Apr 2027,0,0,10,Tablet,10
Advacort Ointment,B4,M4,FS-004,Apr 2027,80,100,25,Tablet,10
Aidra,B5,M5,FS-005,Apr 2027,80,100,25,Tablet,10
Acabel,B6,M6,FS-006,Apr 2027,80,100,25,Tablet,10
Atcam,B7,M7,FS-007,Apr 2027,80,100,25,Tablet,10
Apranax,B8,M8,FS-008,Apr 2027,80,100,25,Tablet,10
Aproxen DS,B9,M9,FS-009,Apr 2027,80,100,25,Tablet,10
Axicam,B10,M10,FS-010,Apr 2027,80,100,25,Tablet,10'

agent-browser eval "(function(){var csv=$(python3 -c "import json; print(json.dumps('''$CSV_DATA'''))");var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted';})()" 2>&1 | tail -1
sleep 2
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 5
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 12

echo ""
echo "=== COUNTS ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -8
echo ""

sleep 10

echo "=== AFTER: Per-item DB check ==="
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
    latest = None
    for i in items:
        if '$name' == i.get('medicine_name','') and 'FS-' in (i.get('batch_number','') or ''):
            latest = i
    if latest:
        print(f'YES|qty={latest.get(\"quantity\")} exp={latest.get(\"expiry_date\")} batch={latest.get(\"batch_number\")}')
    else:
        print('NO|not found with FS- batch')
except Exception as e:
    print(f'ERR|{e}')
")
  SAVED=$(echo "$INV_AFTER" | cut -d'|' -f1)
  DETAIL=$(echo "$INV_AFTER" | cut -d'|' -f2)
  if [ "$SAVED" = "YES" ]; then
    echo "  ✅ \"$name\": saved ($DETAIL)"
    SUCCESS=$((SUCCESS+1))
  else
    echo "  ❌ \"$name\": NOT saved ($DETAIL)"
    FAILED=$((FAILED+1))
  fi
done

echo ""
echo "=== Check if invalid item was NOT saved (correct behavior) ==="
INVALID_CHECK=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
for i in items:
    if 'INVALID-ITEM' in (i.get('medicine_name') or ''):
        print('FOUND (should NOT be)')
        break
else:
    print('NOT in inventory (correct)')
")
echo "  Invalid item: $INVALID_CHECK"
echo ""

echo "============================================================"
echo "FAIL-SAFE RESULTS: $SUCCESS/9 valid items saved, $FAILED failed"
echo "Expected: 9/9 (invalid item should NOT block valid items)"
echo "============================================================"
echo ""
ERR=$(grep -c " 500 " /home/z/my-project/dev-failsafe.log)
echo "500 count: $ERR"
