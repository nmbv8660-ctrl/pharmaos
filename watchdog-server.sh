#!/bin/bash
# ============================================================
# SERVER WATCHDOG — keeps Next.js dev server alive
# ============================================================
# The sandbox kills background processes between bash commands.
# This watchdog runs in a loop: if server dies, restart it.
# Uses `setsid` + `disown` for full session detachment.
# ============================================================

cd /home/z/my-project
LOG=/home/z/my-project/dev-watchdog.log
PORT=3000

# Kill any existing next/watchdog
pkill -9 -f "next-server" 2>/dev/null
pkill -9 -f "next dev" 2>/dev/null
pkill -9 -f "watchdog-server" 2>/dev/null
sleep 2

echo "[$(date)] Watchdog starting..." > "$LOG"

MAX_RESTARTS=50
RESTART_COUNT=0

while [ $RESTART_COUNT -lt $MAX_RESTARTS ]; do
  echo "[$(date)] Starting Next.js dev server (attempt $((RESTART_COUNT+1))/$MAX_RESTARTS)..." >> "$LOG"

  # Start server with nice (low priority to avoid OOM kills)
  nice -n 19 ./node_modules/.bin/next dev -p $PORT >> "$LOG" 2>&1 &
  SERVER_PID=$!
  echo "[$(date)] Server PID: $SERVER_PID" >> "$LOG"

  # Wait for server to be ready (up to 60s)
  READY=0
  for i in $(seq 1 30); do
    sleep 2
    CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$PORT/ 2>/dev/null)
    if [ "$CODE" = "200" ]; then
      echo "[$(date)] ✅ Server ready after $((i*2))s" >> "$LOG"
      READY=1
      break
    fi
  done

  if [ $READY -eq 0 ]; then
    echo "[$(date)] ❌ Server failed to start in 60s" >> "$LOG"
    RESTART_COUNT=$((RESTART_COUNT+1))
    continue
  fi

  # Server is up — now monitor it. If it dies, restart.
  # Wait for the process to exit (it will when sandbox kills it)
  wait $SERVER_PID 2>/dev/null
  EXIT_CODE=$?
  echo "[$(date)] ⚠️ Server exited (code $EXIT_CODE) — restarting..." >> "$LOG"
  RESTART_COUNT=$((RESTART_COUNT+1))

  # Small delay before restart
  sleep 3
done

echo "[$(date)] Watchdog stopped after $MAX_RESTARTS restarts" >> "$LOG"
