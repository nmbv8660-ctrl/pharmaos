#!/bin/bash
# ============================================================
# NEW ACCOUNT FLOW — Real test with fresh signup
# ============================================================
set +e
cd /home/z/my-project

echo "============================================================"
echo "NEW ACCOUNT TEST — Fresh signup + 20-row CSV upload"
echo "============================================================"
echo ""

# Server should be running
curl -s -o /dev/null -w "Server: %{http_code}\n" http://localhost:3000/

# Unique account details
ACCT_NAME="TestStore$(date +%s | tail -c 5)"
ACCT_PIN="1234"
ACCT_EMAIL="test$(date +%s | tail -c 5)@newacct.test"
ACCT_PASS="TestPass123"
echo "=== New account details ==="
echo "  Store Name: $ACCT_NAME"
echo "  Store PIN: $ACCT_PIN"
echo "  Email: $ACCT_EMAIL"
echo "  Password: $ACCT_PASS"
echo ""

# Open browser
agent-browser open http://localhost:3000/ 2>&1 | tail -1
sleep 4

# Click "Register karein" to go to signup
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Register')!==-1){b[i].click();return 'Register';}}return 'not found';})()" 2>&1 | tail -1
sleep 3
agent-browser screenshot /home/z/my-project/newacct-1-register.png 2>&1 | tail -1

# Fill registration form
agent-browser eval "(function(){
  var setNativeValue=function(element, value){
    var v=Object.getOwnPropertyDescriptor(element,'value').set;
    var p=Object.getPrototypeOf(element);
    var pv=Object.getOwnPropertyDescriptor(p,'value').set;
    if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}
    element.dispatchEvent(new Event('input',{bubbles:true}));
    element.dispatchEvent(new Event('change',{bubbles:true}));
  };
  var inp=document.querySelectorAll('input');
  var labels=[];
  inp.forEach(function(i,idx){labels.push(idx+': '+i.placeholder+' type='+i.type);});
  return labels.join('\\n');
})()" 2>&1 | tail -10
echo "---"

# Fill form fields based on typical registration
agent-browser eval "(function(){
  var setNativeValue=function(element, value){
    var v=Object.getOwnPropertyDescriptor(element,'value').set;
    var p=Object.getPrototypeOf(element);
    var pv=Object.getOwnPropertyDescriptor(p,'value').set;
    if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}
    element.dispatchEvent(new Event('input',{bubbles:true}));
    element.dispatchEvent(new Event('change',{bubbles:true}));
  };
  var inp=document.querySelectorAll('input');
  // Find by placeholder
  for(var i=0;i<inp.length;i++){
    var ph=inp[i].placeholder||'';
    var name=inp[i].name||'';
    if(ph.indexOf('Store')!==-1||name.indexOf('store')!==-1){setNativeValue(inp[i],'$ACCT_NAME');}
    else if(ph.indexOf('owner')!==-1||ph.indexOf('Owner')!==-1||name.indexOf('owner')!==-1){setNativeValue(inp[i],'Test Owner');}
    else if(ph.indexOf('phone')!==-1||ph.indexOf('Phone')!==-1){setNativeValue(inp[i],'0300-1234567');}
    else if(ph.indexOf('email')!==-1||ph.indexOf('Email')!==-1||inp[i].type==='email'){setNativeValue(inp[i],'$ACCT_EMAIL');}
    else if(inp[i].type==='password'){setNativeValue(inp[i],'$ACCT_PASS');}
    else if(ph.indexOf('PIN')!==-1||ph.indexOf('pin')!==-1||name.indexOf('pin')!==-1){setNativeValue(inp[i],'$ACCT_PIN');}
    else if(ph.indexOf('address')!==-1||ph.indexOf('Address')!==-1){setNativeValue(inp[i],'Test Address');}
    else if(ph.indexOf('city')!==-1||ph.indexOf('City')!==-1){setNativeValue(inp[i],'Test City');}
    else if(ph.indexOf('license')!==-1||ph.indexOf('License')!==-1){setNativeValue(inp[i],'TEST-LIC-001');}
  }
  return 'form filled';
})()" 2>&1 | tail -1
sleep 2
agent-browser screenshot /home/z/my-project/newacct-2-form-filled.png 2>&1 | tail -1

# Click submit/register button
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){var t=b[i].textContent.trim();if((t.indexOf('Register')!==-1||t.indexOf('Create')!==-1||t.indexOf('Submit')!==-1||t.indexOf('Sign Up')!==-1)&&!b[i].disabled){b[i].click();return 'Clicked: '+t;}}return 'no button';})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/newacct-3-after-register.png 2>&1 | tail -1
echo "=== After registration ==="
agent-browser snapshot -i 2>&1 | head -15
echo ""

# Check if we need to login now
agent-browser eval "(function(){
  var body=document.body.innerText;
  if(body.indexOf('Store Login')!==-1||body.indexOf('Continue')!==-1){return 'on login page';}
  if(body.indexOf('Dashboard')!==-1||body.indexOf('Workstation')!==-1){return 'on dashboard';}
  return 'unknown state';
})()" 2>&1 | tail -1
echo ""

# If on login page, login with new account
echo "=== Login with new account ==="
agent-browser eval "(function(){
  var setNativeValue=function(element, value){
    var v=Object.getOwnPropertyDescriptor(element,'value').set;
    var p=Object.getPrototypeOf(element);
    var pv=Object.getOwnPropertyDescriptor(p,'value').set;
    if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}
    element.dispatchEvent(new Event('input',{bubbles:true}));
    element.dispatchEvent(new Event('change',{bubbles:true}));
  };
  var inp=document.querySelectorAll('input');
  if(inp.length>=2){
    setNativeValue(inp[0],'$ACCT_NAME');
    setNativeValue(inp[1],'$ACCT_PIN');
    return 'filled login';
  }
  return 'no inputs';
})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Continue'&&!b[i].disabled){b[i].click();return 'C';}}})()" 2>&1 | tail -1
sleep 4
# Click Owner
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Owner')!==-1){b[i].click();return 'O';}}})()" 2>&1 | tail -1
sleep 2
# Fill password
agent-browser eval "(function(){var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};var inp=document.querySelectorAll('input');for(var i=0;i<inp.length;i++){if(inp[i].type==='password'){setNativeValue(inp[i],'$ACCT_PASS');return 'P';}}})()" 2>&1 | tail -1
sleep 1
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Login as Owner')!==-1&&!b[i].disabled){b[i].click();return 'L';}}})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/newacct-4-dashboard.png 2>&1 | tail -1
echo "=== Dashboard after login ==="
agent-browser snapshot -i 2>&1 | head -10
echo ""

# Get account ID from localStorage
ACCT_ID=$(agent-browser eval "(function(){return window.localStorage.getItem('po_active_account')||'unknown';})()" 2>&1 | tail -1 | tr -d '"')
echo "=== New account ID: $ACCT_ID ==="
echo ""

# Navigate to Bulk Processor
echo "=== Navigate to Bulk Processor ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('AI Agents Hub')!==-1){b[i].click();return 'AI';}}})()" 2>&1 | tail -1
sleep 3
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Bulk Upload')!==-1){b[i].click();return 'BU';}}})()" 2>&1 | tail -1
sleep 3

# Upload 20-row CSV
echo "=== Upload 20-row CSV ==="
CSV_CONTENT=$(cat /home/z/my-project/test-20row-newacct.csv)
agent-browser eval "(function(){var csv=$(python3 -c "import json; print(json.dumps(open('/home/z/my-project/test-20row-newacct.csv').read()))");var ta=document.querySelector('textarea');if(!ta)return 'no ta';var setNativeValue=function(element, value){var v=Object.getOwnPropertyDescriptor(element,'value').set;var p=Object.getPrototypeOf(element);var pv=Object.getOwnPropertyDescriptor(p,'value').set;if(v&&v!==pv){pv.call(element,value);}else{v.call(element,value);}element.dispatchEvent(new Event('input',{bubbles:true}));element.dispatchEvent(new Event('change',{bubbles:true}));};setNativeValue(ta,csv);return 'pasted len='+ta.value.length;})()" 2>&1 | tail -1
sleep 2

echo "=== Parse ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Parse Text'&&!b[i].disabled){b[i].click();return 'P';}}})()" 2>&1 | tail -1
sleep 6

echo "=== Process ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('Process Items')!==-1&&!b[i].disabled){b[i].click();return 'PR';}}})()" 2>&1 | tail -1
sleep 15
agent-browser screenshot /home/z/my-project/newacct-5-processed.png 2>&1 | tail -1

echo "=== COUNTS ==="
agent-browser snapshot -i 2>&1 | grep -iE "TOTAL|SAVED|FLAGGED|FAILED|NEW|UPDATE|AMBIG" | head -8
echo ""

sleep 10

# Check DB for this account
echo "=== DB CHECK for new account $ACCT_ID ==="
EXPIRES=$((($(date +%s) + 7200) * 1000))
TOKEN_JSON="{\"account_id\":\"$ACCT_ID\",\"role\":\"owner\",\"expires_at\":$EXPIRES}"
TOKEN=$(echo -n "$TOKEN_JSON" | base64 -w 0)

echo "--- Inventory in DB ---"
curl -s "http://localhost:3000/api/pharma/data?type=inventory&account_id=$ACCT_ID" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(f'Total inventory records: {len(items)}')
    for i in items[:5]:
        print(f'  med={i.get(\"medicine_name\")} qty={i.get(\"quantity\")} exp={i.get(\"expiry_date\")} price={i.get(\"sale_price\")}')
    if len(items) > 5: print(f'  ... and {len(items)-5} more')
except Exception as e:
    print(f'Error: {e}')
"
echo ""
echo "--- Medicines in DB ---"
curl -s "http://localhost:3000/api/pharma/data?type=medicines&account_id=$ACCT_ID" \
  -H "Authorization: Bearer $TOKEN" 2>&1 | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get('data', [])
    print(f'Total medicines records: {len(items)}')
    with_strength = sum(1 for m in items if m.get('strength',''))
    print(f'  With strength populated: {with_strength}')
except Exception as e:
    print(f'Error: {e}')
"
echo ""

# Navigate to Formulary
echo "=== Navigate to Formulary ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.trim()==='Medicine Formulary'){b[i].click();return 'MF';}}})()" 2>&1 | tail -1
sleep 6
agent-browser screenshot /home/z/my-project/newacct-6-formulary.png 2>&1 | tail -1
echo "=== Formulary ==="
agent-browser snapshot -i 2>&1 | grep -iE "Total Medicines|Stock Value|medicines found" | head -3
echo ""

# Navigate to POS
echo "=== Navigate to POS ==="
agent-browser eval "(function(){var b=document.querySelectorAll('button');for(var i=0;i<b.length;i++){if(b[i].textContent.indexOf('POS Cashier')!==-1){b[i].click();return 'POS';}}})()" 2>&1 | tail -1
sleep 5
agent-browser screenshot /home/z/my-project/newacct-7-pos.png 2>&1 | tail -1
echo "=== POS ==="
agent-browser snapshot -i 2>&1 | grep -iE "Medicine Catalog|Search by name" | head -3
echo ""

echo "=== Server log errors ==="
grep -iE " 500 |error|Error" /home/z/my-project/dev-newacct2.log | grep -v "Compiled\|compile\|warning\|Warning\|Deprecated\|telemetry" | tail -10
ERR=$(grep -c " 500 " /home/z/my-project/dev-newacct2.log)
echo "500 count: $ERR"
echo ""
echo "=== Screenshots ==="
ls -la /home/z/my-project/newacct-*.png 2>/dev/null
