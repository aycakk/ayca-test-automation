#!/usr/bin/env bash
# Runs the Maestro CLI with this project's settings, e.g. `scripts/maestro.sh studio`.
set -euo pipefail

export MAESTRO_CLI_NO_ANALYTICS=1
export MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED=true
# Homebrew's maestro launcher does not find a JDK by itself.
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"

exec maestro "$@"
