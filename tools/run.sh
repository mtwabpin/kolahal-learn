#!/usr/bin/env bash
# run.sh <tool> [arguments]: a tool with a limit on its memory, one browser at a time.
cd "$(dirname "$0")/.."
exec flock -o "/tmp/k-browser${BROWSER_LOCK:-}.lock" systemd-run --user --scope -q -p MemoryMax=2G -p MemorySwapMax=0 -p CPUQuota=400% nice -n 10 timeout 280 nix shell nixpkgs#nodejs -c node "tools/$1" "${@:2}"
