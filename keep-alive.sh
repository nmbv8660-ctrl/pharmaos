#!/bin/bash
cd /home/z/my-project
nohup bun run dev > /home/z/my-project/dev.log 2>&1 &
SERVER_PID=$!
echo "[$(date)] Server started PID=$SERVER_PID" >> /home/z/my-project/server-watch.log

# Monitor loop — restart if dies
while true; do
  if ! kill -0 $SERVER_PID 2>/dev/null; then
    echo "[$(date)] Server died, restarting..." >> /home/z/my-project/server-watch.log
    nohup bun run dev >> /home/z/my-project/dev.log 2>&1 &
    SERVER_PID=$!
    sleep 5
  fi
  sleep 2
done
