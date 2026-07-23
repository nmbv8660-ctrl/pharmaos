#!/bin/bash
cd /home/z/my-project
echo "[$(date)] Keep-alive started"
while true; do
  # Check if server is responding
  CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" != "200" ]; then
    echo "[$(date)] Server not responding (HTTP $CODE) — killing old + starting fresh..."
    pkill -9 -f "next-server" 2>/dev/null
    pkill -9 -f "next dev" 2>/dev/null
    sleep 2
    # Start fresh
    nohup ./node_modules/.bin/next dev -p 3000 >> /home/z/my-project/dev-keepalive.log 2>&1 &
    disown
    echo "[$(date)] Server starting, waiting for ready..."
    for i in $(seq 1 20); do
      sleep 2
      CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
      if [ "$CODE" = "200" ]; then
        echo "[$(date)] ✅ Server ready (HTTP 200)"
        break
      fi
    done
  fi
  sleep 5
done
