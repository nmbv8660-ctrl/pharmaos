#!/bin/bash
cd /home/z/my-project
pkill -9 -f "next-server" 2>/dev/null
pkill -9 -f "next dev" 2>/dev/null
sleep 1
nohup setsid nice -n 19 ./node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev-cron.log 2>&1 &
disown
