#!/bin/bash
# ============================================================
# PHASE 2 (Browser): Verify client-side bulkProcessMedicines merge logic
# Tests via BULK PROCESSOR UI (not direct API) — the REAL user flow
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "PHASE 2 BROWSER: bulkProcessMedicines merge logic"
echo "============================================================"
echo ""

# Server should still be running from previous test
curl -s -o /dev/null -w "Server: %{http_code}\n" http://localhost:3000/

echo "=== Open browser & login as Dev John ==="
agent-browser open http://localhost:3000/ 2>&1 | tail -2
sleep 3

# Login: store name + PIN
agent-browser eval "(function(){
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
    } else {
      valueSetter.call(element, value);
    }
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
    if (btns[i].textContent.trim() === 'Continue' && !btns[i].disabled) {
      btns[i].click(); return 'Clicked Continue';
    }
  }
})()" 2>&1 | tail -1
sleep 4
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Owner') !== -1) {
      btns[i].click(); return 'Clicked Owner';
    }
  }
})()" 2>&1 | tail -1
sleep 2
agent-browser eval "(function(){
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
    } else {
      valueSetter.call(element, value);
    }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  var inp = document.querySelectorAll('input');
  for (var i = 0; i < inp.length; i++) {
    if (inp[i].type === 'password') {
      setNativeValue(inp[i], 'Joai246265663');
      return 'Password filled';
    }
  }
})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Login as Owner') !== -1 && !btns[i].disabled) {
      btns[i].click(); return 'Clicked Login';
    }
  }
})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/p2-1-dashboard.png 2>&1 | tail -1
echo "✅ Logged in"

echo ""
echo "=== Navigate to AI Agents Hub → Bulk Upload ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('AI Agents Hub') !== -1) {
      btns[i].click(); return 'AI Agents Hub';
    }
  }
})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Bulk Upload') !== -1) {
      btns[i].click(); return 'Bulk Upload';
    }
  }
})()" 2>&1 | tail -1
sleep 3
echo "✅ On Bulk Processor page"

echo ""
echo "=== SCENARIO A: Upload batch 1 of 'BatchTestMed' (expiry Apr 2027, 30 qty, Rs.100) ==="
agent-browser eval "(function(){
  var csv = 'name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nBatchTestMed,TestBrand,TestMfg,BT-BATCH-001,Apr 2027,80,100,30,Tablet,10';
  var ta = document.querySelector('textarea');
  if (!ta) return 'No textarea';
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
    } else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setNativeValue(ta, csv);
  return 'CSV pasted';
})()" 2>&1 | tail -1
sleep 2

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Parse Text' && !btns[i].disabled) {
      btns[i].click(); return 'Parse Text';
    }
  }
})()" 2>&1 | tail -1
sleep 4
agent-browser screenshot /home/z/my-project/p2-2-parsed-A.png 2>&1 | tail -1

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Process Items') !== -1 && !btns[i].disabled) {
      btns[i].click(); return 'Process Items';
    }
  }
})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/p2-3-processed-A.png 2>&1 | tail -1
echo "=== Batch 1 processed ==="
agent-browser snapshot -i 2>&1 | grep -iE "SAVED|FAILED|AMBIG|Total|Saved|Flagged|New|Update" | head -10
echo ""

echo "=== SCENARIO B: Upload SAME med with SAME expiry+price, +20 qty (should MERGE into batch 1) ==="
sleep 2
# Reset and paste new CSV
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Reset' || btns[i].textContent.indexOf('Reset') !== -1) {
      btns[i].click(); return 'Reset';
    }
  }
  return 'No Reset button';
})()" 2>&1 | tail -1
sleep 2

agent-browser eval "(function(){
  var csv = 'name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nBatchTestMed,TestBrand,TestMfg,BT-BATCH-001,Apr 2027,80,100,20,Tablet,10';
  var ta = document.querySelector('textarea');
  if (!ta) return 'No textarea';
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
    } else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setNativeValue(ta, csv);
  return 'CSV 2 pasted';
})()" 2>&1 | tail -1
sleep 2

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Parse Text' && !btns[i].disabled) {
      btns[i].click(); return 'Parse Text 2';
    }
  }
})()" 2>&1 | tail -1
sleep 4

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Process Items') !== -1 && !btns[i].disabled) {
      btns[i].click(); return 'Process Items 2';
    }
  }
})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/p2-4-processed-B.png 2>&1 | tail -1
echo "=== Batch 2 (merge) processed — should show UPDATE ==="
agent-browser snapshot -i 2>&1 | grep -iE "SAVED|FAILED|AMBIG|Total|Saved|Flagged|New|Update" | head -10
echo ""

echo "=== SCENARIO C: Upload SAME med with DIFFERENT expiry (Jun 2028, 15 qty, Rs.120) — should CREATE new batch ==="
sleep 2
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Reset' || btns[i].textContent.indexOf('Reset') !== -1) {
      btns[i].click(); return 'Reset 2';
    }
  }
  return 'No Reset';
})()" 2>&1 | tail -1
sleep 2

agent-browser eval "(function(){
  var csv = 'name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,pack_size\nBatchTestMed,TestBrand,TestMfg,BT-BATCH-002,Jun 2028,90,120,15,Tablet,10';
  var ta = document.querySelector('textarea');
  if (!ta) return 'No textarea';
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
    } else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setNativeValue(ta, csv);
  return 'CSV 3 pasted';
})()" 2>&1 | tail -1
sleep 2

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Parse Text' && !btns[i].disabled) {
      btns[i].click(); return 'Parse 3';
    }
  }
})()" 2>&1 | tail -1
sleep 4

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Process Items') !== -1 && !btns[i].disabled) {
      btns[i].click(); return 'Process 3';
    }
  }
})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/p2-5-processed-C.png 2>&1 | tail -1
echo "=== Batch 3 (new batch) processed — should show NEW or UPDATE ==="
agent-browser snapshot -i 2>&1 | grep -iE "SAVED|FAILED|AMBIG|Total|Saved|Flagged|New|Update" | head -10
echo ""

echo "=== VERIFY: Navigate to Medicine Formulary → search BatchTestMed → check 2 batches exist ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Medicine Formulary') {
      btns[i].click(); return 'Formulary';
    }
  }
})()" 2>&1 | tail -1
sleep 5

agent-browser eval "(function(){
  var setNativeValue = function(element, value) {
    var valueSetter = Object.getOwnPropertyDescriptor(element, 'value').set;
    var prototype = Object.getPrototypeOf(element);
    var prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
    if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
    } else { valueSetter.call(element, value); }
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  };
  var search = document.querySelector('input[placeholder*=\"Search medicines\"]');
  if (search) { setNativeValue(search, 'BatchTestMed'); return 'Searching'; }
  return 'No search';
})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/p2-6-formulary.png 2>&1 | tail -1
echo "=== Formulary search result ==="
agent-browser snapshot -i 2>&1 | grep -E "cell" | head -10
echo ""

echo "=== Check DB directly for BatchTestMed inventory batches ==="
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"acct-dev-john-0001\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)
INV=$(curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=acct-dev-john-0001" \
  -H "Authorization: Bearer $TOKEN" 2>&1)
echo "Inventory batches for BatchTestMed in DB:"
echo "$INV" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    for i in d.get('data', []):
        if 'BatchTestMed' in (i.get('medicine_name') or ''):
            print(f\"  batch_id={i.get('id')} qty={i.get('quantity')} exp={i.get('expiry_date')} price={i.get('sale_price')} batch_no={i.get('batch_number')}\")
except Exception as e:
    print(f'parse error: {e}')
"
echo ""

echo "=== EXPECTED: 2 batches ==="
echo "  Batch 1: exp=2027-04-30 (Apr 2027), qty=50 (30+20 merged), price=100"
echo "  Batch 2: exp=2028-06-30 (Jun 2028), qty=15, price=120"
echo ""

echo "=== FINAL: Check log for errors ==="
ERR=$(grep -iE " 500 |error|Error" /home/z/my-project/dev-phase2.log | grep -v "Compiled\|compile\|warning\|Warning" | tail -10)
if [ -z "$ERR" ]; then
  echo "✅ No errors in log"
else
  echo "$ERR"
fi
echo ""
echo "============================================================"
echo "PHASE 2 BROWSER COMPLETE"
echo "============================================================"
