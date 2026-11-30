#!/usr/bin/env sh
# Fails if the acceptance suite changed since <base-commit>, committed or not.
# Usage: scripts/check-acceptance-untouched.sh <base-commit> [acceptance-dir]
set -eu

base="${1:?usage: $0 <base-commit> [acceptance-dir]}"
dir="${2:-acceptance}"

if [ -n "$(git status --porcelain -- "$dir")" ] || ! git diff --quiet "$base" HEAD -- "$dir"; then
  echo "acceptance suite changed: $dir/ differs from $base" >&2
  exit 1
fi
echo "acceptance suite untouched since $base"
