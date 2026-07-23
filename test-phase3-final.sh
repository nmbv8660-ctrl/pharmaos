#!/bin/bash
# Phase 3 final test — all in one bash invocation
set +e
cd /home/z/my-project

echo "=== Kill old + restart ==="
pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-p3final.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then echo "✅ Server ready"; break; fi
done

echo "=== Login ==="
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

echo "=== Navigate to Bulk Processor ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
sleep 3

echo "=== Paste CSV with flagged item (invalid price=0) ==="
agent-browser eval "(function(){var csv='name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nFinalReviewTest,RTBrand,RTMfg,RT-FINAL,Apr 2027,0,0,10,Tablet,10';var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted';})()" 2>&1 | tail -1
sleep 2

echo "=== Parse ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 4

echo "=== Process ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/p3f-1-processed.png 2>&1 | tail -1

echo "=== Results (counts) ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED" | head -5
echo ""

echo "=== 3 buttons visible? ==="
agent-browser snapshot -i 2>&1 | grep -iE "Confirm & Add|Edit & Add|To Review" | head -5
echo ""

echo "=== Click 'To Review' ==="
SNAP=$(agent-browser snapshot -i 2>&1)
TO_REVIEW_REF=$(echo "$SNAP" | grep "To Review" | grep -oE '@e[0-9]+' | head -1)
echo "To Review ref: $TO_REVIEW_REF"
if [ -n "$TO_REVIEW_REF" ]; then
  agent-browser click "$TO_REVIEW_REF" 2>&1 | tail -1
fi
sleep 3
agent-browser screenshot /home/z/my-project/p3f-2-after-to-review.png 2>&1 | tail -1
echo "=== Success message ==="
agent-browser snapshot -i 2>&1 | grep -iE "Moved to Review|✅" | head -3
echo ""

echo "=== Verify DB (review_queue table) ==="
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)
RQ=$(curl -s "http://localhost:3000/api/pharma/data?type=review_queue&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo "Review Queue DB response:"
echo "$RQ" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(f'  Items in DB: {len(items)}')
    for i in items:
        print(f\"  ✅ name={i.get('medicine_name')} price={i.get('price')} stock={i.get('stock_quantity')} match={i.get('match_type')}\")
except Exception as e:
    print(f'  Error: {e}')
    print(f'  Raw: {sys.stdin.read()[:300]}')
"
echo ""

echo "=== Click Review Queue tab ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Review Queue')!==-1){b[i].click();return 'RQ';}}})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/p3f-3-review-queue-tab.png 2>&1 | tail -1
echo "=== Review Queue tab content ==="
agent-browser snapshot -i 2>&1 | grep -iE "Review Queue|FinalReviewTest|pending|Confirm & Add" | head -5
echo ""

echo "=== Click Confirm & Add ==="
SNAP2=$(agent-browser snapshot -i 2>&1)
CONFIRM_REF=$(echo "$SNAP2" | grep "Confirm & Add" | grep -oE '@e[0-9]+' | head -1)
echo "Confirm ref: $CONFIRM_REF"
if [ -n "$CONFIRM_REF" ]; then
  agent-browser click "$CONFIRM_REF" 2>&1 | tail -1
fi
sleep 6
agent-browser screenshot /home/z/my-project/p3f-4-after-confirm.png 2>&1 | tail -1
echo "=== After Confirm — success message ==="
agent-browser snapshot -i 2>&1 | grep -iE "Added to inventory|✅|pending|khaali" | head -3
echo ""

echo "=== Verify DB after Confirm ==="
echo "--- Review Queue after Confirm ---"
curl -s "http://localhost:3000/api/pharma/data?type=review_queue&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(f'  Items remaining: {len(items)}')
    if len(items) == 0: print('  ✅ Review Queue is EMPTY — item was moved to inventory')
except: print('  parse error')
"
echo ""
echo "--- Inventory after Confirm (check if FinalReviewTest added) ---"
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(f'  Total inventory: {len(items)}')
    found = False
    for i in items:
        if 'FinalReviewTest' in (i.get('medicine_name') or ''):
            print(f\"  ✅ FOUND: {i.get('medicine_name')} qty={i.get('quantity')} exp={i.get('expiry_date')} price={i.get('sale_price')}\")
            found = True
    if not found:
        print('  ❌ FinalReviewTest NOT found in inventory')
except Exception as e: print(f'  Error: {e}')
"
echo ""
echo "=== Errors ==="
ERR=$(grep -c " 500 " /home/z/my-project/dev-p3final.log)
echo "500 count: $ERR"
echo ""
echo "=== File hashes ==="
md5sum src/lib/pharma/review-queue.ts src/components/pharma/views/bulk-processor-view.tsx src/app/api/pharma/data/bulk/route.ts src/app/api/pharma/data/route.ts
