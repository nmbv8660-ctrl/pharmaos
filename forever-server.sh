#!/bin/bash
cd /home/z/my-project
echo "[$(date)] Forever-server started" >> /home/z/my-project/forever.log
while true; do
  # Check if server is responding
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" != "200" ]; then
    echo "[$(date)] Server down (HTTP $CODE) — restarting..." >> /home/z/my-project/forever.log
    pkill -9 -f "next-server" 2>/dev/null
    pkill -9 -f "next dev" 2>/dev/null
    sleep 2
    # Start fresh
    nohup ./node_modules/.bin/next dev -p 3000 >> /home/z/my-project/forever-dev.log 2>&1 &
    disown
    # Wait for ready
    for i in $(seq 1 15); do
      sleep 2
      CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
      if [ "$CODE" = "200" ]; then
        echo "[$(date)] ✅ Server ready" >> /home/z/my-project/forever.log
        break
      fi
    done
  fi
  sleep 5
done
