#!/bin/bash
# Full end-to-end test v2: correct login flow (store name + PIN, then email + password)
set +e
cd /home/z/my-project

echo "========================================"
echo "STEP 1: Kill old server, clean cache"
echo "========================================"
pkill -9 -f "next" 2>/dev/null
pkill -9 -f "agent-browser" 2>/dev/null
sleep 2
rm -rf .next
rm -f /home/z/my-project/dev.log

echo "========================================"
echo "STEP 2: Verify file hash of date-utils.ts"
echo "========================================"
HASH=$(md5sum src/lib/pharma/date-utils.ts | awk '{print $1}')
echo "date-utils.ts hash: $HASH"
if [ "$HASH" = "e04e1babefceae49727384840795c75c" ]; then
  echo "✅ HASH MATCHES - date fix is deployed"
else
  echo "❌ HASH MISMATCH - fix NOT deployed!"
  exit 1
fi

BULK_HASH=$(md5sum src/lib/pharma/bulk-processor.ts | awk '{print $1}')
echo "bulk-processor.ts hash: $BULK_HASH"

echo "========================================"
echo "STEP 3: Start dev server"
echo "========================================"
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
disown
echo "Server PID: $!"

echo "========================================"
echo "STEP 4: Wait for server ready"
echo "========================================"
for i in $(seq 1 40); do
  sleep 2
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" = "200" ]; then
    echo "✅ Server ready after $((i*2))s"
    break
  fi
  if [ $i -eq 40 ]; then
    echo "❌ Server failed to start"
    tail -20 /home/z/my-project/dev.log
    exit 1
  fi
done

echo "========================================"
echo "STEP 5: Open browser & login"
echo "========================================"
agent-browser open http://localhost:3000/ 2>&1 | tail -2
sleep 3
agent-browser screenshot /home/z/my-project/proof-1-login.png 2>&1 | tail -1

echo "--- Filling store name (Dev John) ---"
agent-browser fill @e9 "Dev John" 2>&1 | tail -1
sleep 1
echo "--- Filling store PIN (2462) ---"
agent-browser fill @e7 "2462" 2>&1 | tail -1
sleep 1
agent-browser screenshot /home/z/my-project/proof-2-login-filled.png 2>&1 | tail -1
echo "--- Snapshot after fill ---"
agent-browser snapshot -i 2>&1 | head -15

echo "--- Click Continue ---"
agent-browser click @e8 2>&1 | tail -1
sleep 4
agent-browser screenshot /home/z/my-project/proof-3-step2.png 2>&1 | tail -1
echo "--- After step 1 submit, snapshot ---"
agent-browser snapshot -i 2>&1 | head -25

echo "========================================"
echo "STEP 6: Step 2 - email + password"
echo "========================================"
# Get fresh refs
SNAP=$(agent-browser snapshot -i 2>&1)
echo "$SNAP" | head -25
# Find email and password fields
EMAIL_REF=$(echo "$SNAP" | grep -i "email" | grep -oE '@e[0-9]+' | head -1)
PASS_REF=$(echo "$SNAP" | grep -i "password\|••" | grep -oE '@e[0-9]+' | head -1)
LOGIN_BTN=$(echo "$SNAP" | grep -i "login\|continue\|submit" | grep -oE '@e[0-9]+' | head -1)
echo "Email ref: $EMAIL_REF, Pass ref: $PASS_REF, Login btn: $LOGIN_BTN"

if [ -n "$EMAIL_REF" ] && [ -n "$PASS_REF" ]; then
  agent-browser fill "$EMAIL_REF" "dev@pharmaos.internal" 2>&1 | tail -1
  sleep 1
  agent-browser fill "$PASS_REF" "Joai246265663" 2>&1 | tail -1
  sleep 1
  agent-browser screenshot /home/z/my-project/proof-4-step2-filled.png 2>&1 | tail -1
  if [ -n "$LOGIN_BTN" ]; then
    agent-browser click "$LOGIN_BTN" 2>&1 | tail -1
    sleep 5
    agent-browser screenshot /home/z/my-project/proof-5-dashboard.png 2>&1 | tail -1
    echo "--- After login, snapshot ---"
    agent-browser snapshot -i 2>&1 | head -30
  fi
fi

echo "========================================"
echo "STEP 7: Navigate to Bulk Import"
echo "========================================"
# Find bulk import in sidebar
agent-browser snapshot -i 2>&1 | grep -i -E "bulk|import|stock|receiv" | head -10
# Try clicking Stock Receiving
agent-browser find text "Stock Receiving" click 2>&1 | tail -2
sleep 3
agent-browser screenshot /home/z/my-project/proof-6-stock-receiving.png 2>&1 | tail -1
echo "--- Stock Receiving page snapshot ---"
agent-browser snapshot -i 2>&1 | head -40

echo "========================================"
echo "TEST COMPLETE"
echo "========================================"
ls -la /home/z/my-project/proof-*.png 2>/dev/null | tail -10
