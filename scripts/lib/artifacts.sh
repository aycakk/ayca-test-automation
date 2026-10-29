# Sourced by the run scripts: tidies a run's files once Maestro is done.

# scrub_passwords <path>...: Maestro copies every MAESTRO_* variable and each
# typed text into commands.json and its logs, whatever the inputText label, so
# the test account passwords (MAESTRO_<ROLE>_PASSWORD from .env, see scripts/accounts.sh)
# are blanked in the text files under the given paths, also JSON-escaped.
scrub_passwords() {
  local name value escaped variant
  for name in $(compgen -v | grep -E '^MAESTRO_[A-Z_]+_PASSWORD$' || true); do
    value="${!name}"
    [[ -n "$value" ]] || continue
    escaped="${value//\\/\\\\}"
    escaped="${escaped//\"/\\\"}"
    for variant in "$value" "$escaped"; do
      grep -rlIF -- "$variant" "$@" 2>/dev/null | while IFS= read -r file; do
        SECRET="$variant" perl -pi -e 's/\Q$ENV{SECRET}\E/********/g' "$file"
      done || true
    done
  done
}

# compress_device_logs <dir>: Maestro keeps the device's system log for each
# flow (the simulator's device-simulator.log, about 15 MB; Android's
# device-logcat.txt); gzip keeps it readable (zless) at a tenth of the size.
compress_device_logs() {
  find "$1" -type f \( -name 'device-*.log' -o -name 'device-*.txt' \) -size +1M -exec gzip -9 {} + 2>/dev/null || true
}
