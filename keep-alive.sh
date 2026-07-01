#!/bin/bash
cd /home/z/my-project
# Simple keep-alive: restart if dies, but check properly
while true; do
  # Check if server is actually listening
  if ! curl -s --max-time 3 -o /dev/null http://localhost:3000 2>/dev/null; then
    # Server not responding, (re)start it
    echo "[$(date)] Server not responding, starting..." >> /home/z/my-project/server-watch.log
    pkill -f "next dev" 2>/dev/null
    sleep 1
    nohup bun run dev >> /home/z/my-project/dev.log 2>&1 &
    sleep 10
  fi
  sleep 5
done
