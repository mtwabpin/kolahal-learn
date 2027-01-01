#!/usr/bin/env bash
# run.sh <tool> [arguments]: a tool with a limit on its memory, one browser at a time for each BROWSER_LOCK, and never more than BROWSERS (6) on the computer.
cd "$(dirname "$0")/.."
exec flock -o "/tmp/k-browser${BROWSER_LOCK:-}.lock" bash -c '
  while :; do for s in $(seq "${BROWSERS:-6}"); do exec 9> "/tmp/k-slot$s.lock"; flock -n 9 && break 2; done; sleep 1; done
  systemd-run --user --scope -q -p MemoryMax=2G -p MemorySwapMax=0 -p CPUQuota=400% nice -n 10 timeout 280 nix shell nixpkgs#nodejs -c node "tools/$1" "${@:2}" 9>&-' _ "$@"
