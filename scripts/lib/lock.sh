# Sourced by the build and run scripts so runs that share the build clone or the
# test simulator take turns (a nightly run and a manual run, for example).

# acquire_lock <dir> <max-wait-seconds>: waits until it can create the lock
# directory and removes it when the calling script exits. A lock older than
# 4 hours belongs to a run that was killed and is cleared.
acquire_lock() {
  local lock="$1" max_wait="$2" waited=0
  # find fails when there is no lock; callers run under set -e.
  find "$lock" -maxdepth 0 -mmin +240 -exec rmdir {} \; 2>/dev/null || true
  until mkdir "$lock" 2>/dev/null; do
    if [[ "$waited" -ge "$max_wait" ]]; then
      echo "Gave up after ${max_wait}s waiting for $lock" >&2
      return 1
    fi
    [[ "$waited" -eq 0 ]] && echo "Waiting for another run to finish ($lock)"
    sleep 15
    waited=$((waited + 15))
  done
  trap "rmdir '$lock' 2>/dev/null" EXIT
}
