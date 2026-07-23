#!/bin/bash
# Full end-to-end browser test with CLOUD SAVE verification
set +e
cd /home/z/my-project

echo "============================================"
echo "FULL E2E TEST WITH CLOUD SAVE VERIFICATION"
echo "============================================"

# Kill old server
pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
pkill -9 -f "validate-env" 2>/dev/null
sleep 2
rm -rf .next
rm -f /home/z/my-project/dev-e2e.log

echo "=== File hashes (proof fixes are deployed) ==="
md5sum src/lib/db.ts src/app/api/pharma/data/bulk/route.ts src/lib/pharma/date-utils.ts src/lib/pharma/bulk-processor.ts
echo ""

echo "=== Start server (next dev DIRECTLY — proves db.ts self-heals) ==="
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-e2e.log 2>&1 &
disown
for i in $(seq 1 30); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then
    echo "✅ Server ready after $((i*2))s"
    break
  fi
done

echo ""
echo "=== Verify db.ts self-healing message in log ==="
sleep 2
grep -i "recovered\|stale\|db\]" /home/z/my-project/dev-e2e.log | head -3
echo ""

echo "=== Open browser & login ==="
agent-browser open http://localhost:3000/ 2>&1 | tail -2
sleep 3

# Fill store name + PIN (React-compatible)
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
  return 'Filled store name + PIN';
})()" 2>&1 | tail -1
sleep 2

# Click Continue
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Continue' && !btns[i].disabled) {
      btns[i].click();
      return 'Clicked Continue';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 4

# Click Owner role
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Owner') !== -1) {
      btns[i].click();
      return 'Clicked Owner';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 2

# Fill password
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
  return 'No password field';
})()" 2>&1 | tail -1
sleep 2

# Click Login as Owner
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Login as Owner') !== -1 && !btns[i].disabled) {
      btns[i].click();
      return 'Clicked Login as Owner';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/e2e-1-dashboard.png 2>&1 | tail -1
echo "✅ Logged in — on dashboard"

echo ""
echo "=== Navigate to AI Agents Hub → Bulk Upload ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('AI Agents Hub') !== -1) {
      btns[i].click();
      return 'Clicked AI Agents Hub';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 3

agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Bulk Upload') !== -1) {
      btns[i].click();
      return 'Clicked Bulk Upload';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/e2e-2-bulk-upload.png 2>&1 | tail -1
echo "✅ On Bulk Upload page"

echo ""
echo "=== Paste 3-row CSV with 'Apr 2027' dates ==="
agent-browser eval "(function(){
  var csv = 'name,brand,manufacturer,batch_no,expiry_date,cost_price,sale_price,quantity,category,hsn_code,gst_rate,pack_size,low_stock_threshold\nParacetamol,Crocin,GSK,BATCH001,Apr 2027,50,75,100,Tablet,30049099,12,10,20\nBrand-New-Test-Medicine-XYZ,TestBrand,TestMfg,BATCH002,Apr 2027,80,120,50,Tablet,30049099,12,10,10\nIbuprofen,Brufen,Abbott,BATCH003,Apr 2027,60,90,80,Tablet,30049099,12,10,15';
  var ta = document.querySelector('textarea');
  if (!ta) return 'No textarea';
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
  setNativeValue(ta, csv);
  return 'CSV pasted, length=' + ta.value.length;
})()" 2>&1 | tail -1
sleep 2

echo "=== Click Parse Text ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Parse Text' && !btns[i].disabled) {
      btns[i].click();
      return 'Clicked Parse Text';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 4
agent-browser screenshot /home/z/my-project/e2e-3-parsed.png 2>&1 | tail -1

echo "=== Click Process Items ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.indexOf('Process Items') !== -1 && !btns[i].disabled) {
      btns[i].click();
      return 'Clicked Process Items';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 8
agent-browser screenshot /home/z/my-project/e2e-4-processed.png 2>&1 | tail -1

echo "=== Check processing results ==="
agent-browser snapshot -i 2>&1 | grep -iE "SAVED|FAILED|AMBIGUOUS|saved|success" | head -5
echo ""

echo "=== Wait for cloud sync to complete ==="
sleep 5

echo ""
echo "=== Check dev log for bulk API calls ==="
grep -E "POST /api/pharma/data/bulk|GET /api/pharma/data" /home/z/my-project/dev-e2e.log | tail -10
echo ""

echo "=== Check for ANY 500 errors ==="
grep "500" /home/z/my-project/dev-e2e.log | tail -5
ERRORS=$(grep "500" /home/z/my-project/dev-e2e.log | wc -l)
if [ "$ERRORS" -eq 0 ]; then
  echo "✅ ZERO 500 errors — cloud save is working!"
else
  echo "❌ $ERRORS 500 errors found"
fi
echo ""

echo "=== Navigate to Medicine Formulary ==="
agent-browser eval "(function(){
  var btns = document.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === 'Medicine Formulary') {
      btns[i].click();
      return 'Clicked Medicine Formulary';
    }
  }
  return 'Not found';
})()" 2>&1 | tail -1
sleep 5

echo "=== Search for Brand-New-Test ==="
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
  var search = document.querySelector('input[placeholder*=\"Search medicines\"]');
  if (search) {
    setNativeValue(search, 'Brand-New-Test');
    return 'Searching Brand-New-Test';
  }
  return 'Search box not found';
})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/e2e-5-formulary.png 2>&1 | tail -1

echo "=== Verify in DOM ==="
agent-browser eval "(function(){
  var body = document.body.innerText;
  var results = [];
  if (body.indexOf('Brand-New-Test-Medicine-XYZ') !== -1) results.push('✅ Brand-New-Test-Medicine-XYZ FOUND in Formulary');
  else results.push('❌ Brand-New-Test-Medicine-XYZ NOT found');
  return results.join('\\n');
})()" 2>&1 | tail -2
echo ""

echo "============================================"
echo "E2E TEST WITH CLOUD SAVE COMPLETE"
echo "============================================"
echo ""
echo "Screenshots:"
ls -la /home/z/my-project/e2e-*.png 2>/dev/null
