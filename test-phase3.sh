#!/bin/bash
# ============================================================
# PHASE 3: Flagged items 3 buttons + Review Queue test
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "PHASE 3: Flagged Items 3 Buttons + Review Queue"
echo "============================================================"
echo ""

curl -s -o /dev/null -w "Server: %{http_code}\n" http://localhost:3000/
echo ""

echo "=== Open browser & login as Dev John ==="
agent-browser open http://localhost:3000/ 2>&1 | tail -2
sleep 3

agent-browser eval "(function(){
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) { prototypeValueSetter.call(element, value); }
    else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  var inp = document.querySelectorAll('input');
  setNativeValue(inp[0], 'Dev John');
  setNativeValue(inp[1], '2462');
  return 'Filled';
})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Continue' && !btns[i].disabled) { btns[i].click(); return 'Continue'; }
  }
})()" 2>&1 | tail -1
sleep 4
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Owner') !== -1) { btns[i].click(); return 'Owner'; }
  }
})()" 2>&1 | tail -1
sleep 2
agent-browser eval "(function(){
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) { prototypeValueSetter.call(element, value); }
    else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  var inp = document.querySelectorAll('input');
  for (var i = 0; i < inp.length; i++) {
    if (inp[i].type === 'password') { setNativeValue(inp[i], 'Joai246265663'); return 'Password'; }
  }
})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Login as Owner') !== -1 && !btns[i].disabled) { btns[i].click(); return 'Login'; }
  }
})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/p3-1-dashboard.png 2>&1 | tail -1
echo "✅ Logged in"

echo ""
echo "=== Navigate to AI Agents Hub → Bulk Upload ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('AI Agents Hub') !== -1) { btns[i].click(); return 'AI Agents'; }
  }
})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Bulk Upload') !== -1) { btns[i].click(); return 'Bulk Upload'; }
  }
})()" 2>&1 | tail -1
sleep 3
echo "✅ On Bulk Processor page"

echo ""
echo "=== Upload CSV with FLAGGED items (invalid price + missing stock) ==="
echo "Row 1: FlaggedMed-1, price=0 (invalid) — should be FLAGGED"
echo "Row 2: FlaggedMed-2, stock=missing — should be FLAGGED"
echo "Row 3: CleanMed-1, valid data — should be CLEAN (auto-saved)"
agent-browser eval "(function(){
  var csv = 'name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nFlaggedMed-1,FlagBrand,FlagMfg,FB-001,Apr 2027,0,0,10,Tablet,10\nFlaggedMed-2,FlagBrand2,FlagMfg2,FB-002,May 2027,50,75,0,Tablet,10\nCleanMed-Phase3,CleanBrand,CleanMfg,CB-001,Jun 2027,80,100,30,Tablet,10';
  var ta = document.querySelector('textarea');
  if (!ta) return 'No textarea';
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) { prototypeValueSetter.call(element, value); }
    else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setNativeValue(ta, csv);
  return 'CSV pasted';
})()" 2>&1 | tail -1
sleep 2

echo "=== Parse Text ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Parse Text' && !btns[i].disabled) { btns[i].click(); return 'Parsed'; }
  }
})()" 2>&1 | tail -1
sleep 4
agent-browser screenshot /home/z/my-project/p3-2-parsed.png 2>&1 | tail -1

echo "=== Click Process Items ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Process Items') !== -1 && !btns[i].disabled) { btns[i].click(); return 'Processed'; }
  }
})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/p3-3-processed.png 2>&1 | tail -1
echo "=== Processing results ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -10
echo ""

echo "=== Check if 3 buttons visible for flagged items ==="
agent-browser snapshot -i 2>&1 | grep -iE "Confirm.*Add|Edit.*Add|To Review|Move.*Review" | head -10
echo ""

echo "=== Click 'To Review' on first flagged item (move to Review Queue) ==="
# Find the "To Review" button and click it
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    var t = btns[i].textContent.trim();
    if (t.indexOf('To Review') !== -1) {
      btns[i].click();
      return 'Clicked To Review on first flagged item';
    }
  }
  return 'To Review button not found';
})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/p3-4-after-move-to-review.png 2>&1 | tail -1
echo "=== Check for success message ==="
agent-browser snapshot -i 2>&1 | grep -iE "Moved to Review|success|✅" | head -5
echo ""

echo "=== Click Review Queue tab ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Review Queue') !== -1) {
      btns[i].click();
      return 'Clicked Review Queue tab';
    }
  }
  return 'Review Queue tab not found';
})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/p3-5-review-queue.png 2>&1 | tail -1
echo "=== Review Queue content ==="
agent-browser snapshot -i 2>&1 | grep -iE "Review Queue|FlaggedMed|Confirm.*Add|Edit.*Add|Delete|pending" | head -10
echo ""

echo "=== Verify item is in DB (review_queue table) ==="
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)
curl -s "http://localhost:3000/api/pharma/data?type=review_queue&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
print(f'Review Queue items in DB: {len(items)}')
for i in items:
    print(f\"  id={i.get('id')} name={i.get('medicine_name')} price={i.get('price')} stock={i.get('stock_quantity')} match={i.get('match_type')}\")
"
echo ""

echo "=== Click 'Confirm & Add' on Review Queue item ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    var t = btns[i].textContent.trim();
    if (t.indexOf('Confirm & Add') !== -1 && btns[i].closest('table')) {
      btns[i].click();
      return 'Clicked Confirm & Add in Review Queue';
    }
  }
  return 'Confirm & Add not found in Review Queue';
})()" 2>&1 | tail -1
sleep 5
agent-browser screenshot /home/z/my-project/p3-6-after-confirm-add.png 2>&1 | tail -1
echo "=== Check for success message ==="
agent-browser snapshot -i 2>&1 | grep -iE "Added to inventory|success|✅" | head -5
echo ""

echo "=== Verify item moved from Review Queue to Inventory (DB) ==="
sleep 2
echo "--- Review Queue after Confirm ---"
curl -s "http://localhost:3000/api/pharma/data?type=review_queue&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
print(f'Review Queue items remaining: {len(items)}')
for i in items:
    print(f\"  name={i.get('medicine_name')}\")
"
echo ""
echo "--- Inventory after Confirm (check if FlaggedMed added) ---"
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
items = d.get('data', [])
print(f'Total inventory records: {len(items)}')
for i in items:
    if 'FlaggedMed' in (i.get('medicine_name') or '') or 'CleanMed' in (i.get('medicine_name') or ''):
        print(f\"  ✅ {i.get('medicine_name')} qty={i.get('quantity')} exp={i.get('expiry_date')} price={i.get('sale_price')}\")
"
echo ""

echo "=== Check log for errors ==="
ERR=$(grep -iE " 500 |Argument.*missing|Unknown argument" /home/z/my-project/dev-phase3.log | wc -l)
echo "500/error count: $ERR"
if [ "$ERR" -gt 0 ]; then
  grep -iE " 500 |Argument.*missing|Unknown argument" /home/z/my-project/dev-phase3.log | tail -5
fi
echo ""
echo "============================================================"
echo "PHASE 3 TEST COMPLETE"
echo "============================================================"
