#!/bin/bash
# Self-healing dev server daemon
# Uses a double-fork to fully detach from any process group
cd /home/z/my-project

# Ensure .env is correct (sandbox overwrites it)
echo 'DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/postgres' > .env

# Export the correct DATABASE_URL so child processes inherit it
export DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"

# Start next dev directly (bypass bun to reduce process tree depth)
exec node node_modules/.bin/next dev -p 3000 > dev.log 2>&1
