#!/bin/bash
cd /home/z/my-project
while true; do
  if ! curl -s --max-time 3 -o /dev/null http://localhost:3000 2>/dev/null; then
    echo "[$(date)] Restarting..." >> server-watch.log
    pkill -f "next dev" 2>/dev/null; sleep 1
    nohup bun run dev >> dev.log 2>&1 &
    sleep 12
  fi
  sleep 5
done
