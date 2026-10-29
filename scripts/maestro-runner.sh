#!/usr/bin/env bash
# Runs maestro-runner (DeviceLab's Maestro-compatible runner, which also drives
# physical iPhones) with this project's settings. It runs the same flows as
# scripts/maestro.sh; this is the pilot for one runner on Android and iOS
# devices (docs/DECISIONS.md, 2026-10-28).
#
# The binary is not installed system-wide: build/tools/maestro-runner/ holds the
# release unpacked from GitHub (checked against its SHA-256), with its device
# drivers. Usage: scripts/maestro-runner.sh <maestro-runner arguments>, e.g.
#   scripts/maestro-runner.sh --platform android --device emulator-5554 test maestro/flows/x.yaml
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$ROOT/build/tools/maestro-runner/bin/maestro-runner"
[[ -x "$BIN" ]] || { echo "maestro-runner yok: $BIN (docs/how-to-run.md, \"maestro-runner\")." >&2; exit 1; }
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
# No usage statistics leave this Mac (as MAESTRO_CLI_NO_ANALYTICS in scripts/maestro.sh).
export MAESTRO_RUNNER_NO_TELEMETRY=1 DO_NOT_TRACK=1
export PATH="/opt/homebrew/bin:$PATH"
exec "$BIN" "$@"
