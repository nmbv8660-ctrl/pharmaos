#!/bin/bash
cd /home/z/my-project
while true; do
  # Check if server is running
  HTTP=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
  if [ "$HTTP" != "200" ]; then
    echo "[$(date)] Server down (HTTP $HTTP), restarting..."
    pkill -f "next dev" 2>/dev/null
    sleep 2
    # Restore .env (sandbox overwrites it)
    echo 'DATABASE_URL=postgresql://postgres.okzueodczieadpfzniel:Joai24626%23%23@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres' > .env
    nohup bun run dev > dev.log 2>&1 &
    echo "[$(date)] Server restarted (PID $!)"
    sleep 15
  fi
  sleep 10
done
