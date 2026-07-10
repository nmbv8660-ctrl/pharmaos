#!/usr/bin/env python3
"""Robust dev server watchdog — restarts Next.js server when it dies."""
import subprocess
import time
import os
import signal

def main():
    # Make sure we're in our own process group
    os.setsid() if hasattr(os, 'setsid') else None
    
    while True:
        print(f"[{time.strftime('%H:%M:%S')}] Starting dev server...", flush=True)
        # Start the dev server as a child process
        proc = subprocess.Popen(
            ['npx', 'next', 'dev', '-p', '3000', '-H', '0.0.0.0'],
            stdout=open('/home/z/my-project/dev.log', 'a'),
            stderr=subprocess.STDOUT,
            cwd='/home/z/my-project',
            # Don't forward signals — let us handle it
            preexec_fn=os.setsid,
        )
        print(f"[{time.strftime('%H:%M:%S')}] Dev server PID: {proc.pid}", flush=True)
        
        # Wait for it to die
        rc = proc.wait()
        print(f"[{time.strftime('%H:%M:%S')}] Dev server exited with code {rc}, restarting in 2s...", flush=True)
        time.sleep(2)

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("Watchdog killed by SIGINT")
