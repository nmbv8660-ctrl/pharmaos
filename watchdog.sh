#!/bin/bash
# Watchdog: keeps server alive forever
cd /home/z/my-project
LOG=/home/z/my-project/watchdog.log
echo "[$(date)] Watchdog started" >> $LOG

while true; do
  # Check if next-server process exists
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    echo "[$(date)] Server not running — starting..." >> $LOG
    # Kill any stale processes
    pkill -9 -f "next dev" 2>/dev/null
    sleep 1
    # Start server with maximum detachment
    setsid ./node_modules/.bin/next dev -p 3000 >> /home/z/my-project/dev-watch.log 2>&1 &
    disown
    # Wait for ready
    for i in $(seq 1 20); do
      sleep 2
      CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
      if [ "$CODE" = "200" ]; then
        echo "[$(date)] ✅ Server ready" >> $LOG
        break
      fi
    done
  fi
  sleep 5
done
