#!/usr/bin/env sh
# Installs or updates the dyso-ai harness in a target repository. Needs Node.js 20 or newer.
# Usage: ./install.sh <target-repo>
#
# What it changes, and how it keeps what the repository has, is decided in installer/.
# Run it again at any time to update. Review the changes with git in the target repo.
set -eu

command -v node >/dev/null 2>&1 || { echo "install.sh needs Node.js 20 or newer: https://nodejs.org" >&2; exit 1; }
exec node "$(dirname "$0")/installer/cli.js" "$@"
