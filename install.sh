#!/usr/bin/env sh
# Installs or updates the dyso-ai harness in a target repository.
# Usage: ./install.sh <target-repo>
#
# - Harness-owned files (skills, code layouts, the acceptance guard) are copied, replacing older versions.
# - Project-owned files (AGENTS.md, CLAUDE.md) are created only when missing.
# - Agent config (.mcp.json, .claude/settings.json, .codex/config.toml) is created when missing.
#   Existing JSON config gets the harness's missing entries merged in (needs jq); the project's values win.
#   Existing TOML config is never changed: you get a warning to merge it by hand.
# - docs/, acceptance/ and the project's code are never touched.
# Run it again at any time to update. Review the changes with git in the target repo.
set -eu

src=$(cd "$(dirname "$0")" && pwd)
target="${1:?usage: $0 <target-repo>}"
[ -d "$target" ] || { echo "not a directory: $target" >&2; exit 1; }
target=$(cd "$target" && pwd)
[ "$target" != "$src" ] || { echo "target is the harness itself" >&2; exit 1; }

version_file="$target/.dyso-ai-version"
# Only an unmodified release is recorded as its plain number. Any other clone gets a suffix, such as 1.0.0-dev.c220091.
version=$(sed -n 's/^  "version": "\(.*\)",*$/\1/p' "$src/package.json")
[ -n "$version" ] || { echo "no version in $src/package.json" >&2; exit 1; }
if [ -e "$src/.git" ]; then
  changes=$(git -C "$src" status --porcelain)
  if [ -n "$changes" ] || ! git -C "$src" tag --points-at HEAD | grep -qxF "v$version"; then
    version="$version-dev.$(git -C "$src" rev-parse --short HEAD)"
    [ -z "$changes" ] || version="$version.dirty"
  fi
fi

warnings=""
warn() { warnings="$warnings
- $1"; }
say() { echo "$1"; }

[ -d "$target/.git" ] || warn "$target is not a git repository: you won't be able to review the changes with git."

if [ -f "$version_file" ]; then
  say "Updating dyso-ai in $target: $(sed -n 's/^version=//p' "$version_file") -> $version"
else
  say "Installing dyso-ai $version in $target"
fi

# --- Skills -------------------------------------------------------------------
mkdir -p "$target/.agents/skills"
new_skills=$(ls "$src/.agents/skills")
old_skills=$( [ -f "$version_file" ] && sed -n 's/^skill=//p' "$version_file" || true)

for s in $old_skills; do
  if ! echo "$new_skills" | grep -qx "$s" && [ -d "$target/.agents/skills/$s" ]; then
    rm -rf "$target/.agents/skills/$s"
    say "  removed skill: $s (no longer in the harness)"
  fi
done

for s in $new_skills; do
  dest="$target/.agents/skills/$s"
  if [ ! -d "$dest" ]; then
    say "  added skill: $s"
  elif ! diff -rq "$src/.agents/skills/$s" "$dest" >/dev/null 2>&1; then
    say "  updated skill: $s"
  fi
  rm -rf "$dest"
  cp -R "$src/.agents/skills/$s" "$dest"
done

# Claude Code reads skills from .claude/skills: point it at the shared folder.
mkdir -p "$target/.claude"
if [ -L "$target/.claude/skills" ]; then
  :
elif [ -e "$target/.claude/skills" ]; then
  warn ".claude/skills already exists and is not a symlink. Move its skills into .agents/skills, delete it, and rerun, so Claude Code and Codex share one set."
else
  ln -s ../.agents/skills "$target/.claude/skills"
  say "  linked .claude/skills -> ../.agents/skills"
fi

# --- Other harness-owned files ---------------------------------------------------
copy_owned() { # <path relative to both roots>
  if [ ! -e "$target/$1" ]; then say "  added: $1"
  elif ! diff -rq "$src/$1" "$target/$1" >/dev/null 2>&1; then say "  updated: $1"
  fi
  mkdir -p "$(dirname "$target/$1")"
  rm -rf "${target:?}/$1"
  cp -R "$src/$1" "$target/$1"
}
copy_owned scripts/check-acceptance-untouched.sh
copy_owned templates/code-layouts

# --- Project-owned files: create only ---------------------------------------------
if [ ! -e "$target/AGENTS.md" ]; then
  cp "$src/templates/AGENTS.md" "$target/AGENTS.md"
  say "  created: AGENTS.md (fill in the project overview)"
else
  if ! grep -q '^<!-- dyso-ai:start' "$target/AGENTS.md"; then
    warn "AGENTS.md exists and was left alone. Copy the part between the dyso-ai:start and dyso-ai:end markers, markers included, from $src/templates/AGENTS.md. Remove any older 'Where to find things' and 'Implementing a BRD' sections, which use the old skill names."
  fi
fi
if [ ! -e "$target/CLAUDE.md" ]; then
  echo '@AGENTS.md' > "$target/CLAUDE.md"
  say "  created: CLAUDE.md"
elif ! grep -q '@AGENTS.md' "$target/CLAUDE.md"; then
  warn "CLAUDE.md exists but does not import AGENTS.md. Add a line with @AGENTS.md."
fi

# --- Agent config --------------------------------------------------------------
# Deep merge: objects merge key by key, arrays get the missing items, and the project's values win.
# An MCP server the project already defines is kept whole: half of two server definitions would break it.
merge_json() { # <path relative to both roots>
  dest="$target/$1"
  if [ ! -e "$dest" ]; then
    mkdir -p "$(dirname "$dest")"
    cp "$src/$1" "$dest"
    say "  created: $1"
    return
  fi
  if ! command -v jq >/dev/null 2>&1; then
    warn "$1 exists and jq is not installed. Merge $src/$1 into it by hand."
    return
  fi
  tmp=$(mktemp)
  if jq -s '
    def m($a; $b; $path):
      if ($path | length) == 2 and $path[0] == "mcpServers" and $a != null then $a
      elif ($a|type) == "object" and ($b|type) == "object" then
        reduce (($a + $b) | keys_unsorted[]) as $k ($a; .[$k] = m($a[$k]; $b[$k]; $path + [$k]))
      elif ($a|type) == "array" and ($b|type) == "array" then $a + ($b - $a)
      elif $a == null then $b
      else $a end;
    m(.[0]; .[1]; [])' "$dest" "$src/$1" > "$tmp" 2>/dev/null; then
    if cmp -s "$tmp" "$dest" || [ "$(jq -S . "$tmp")" = "$(jq -S . "$dest")" ]; then
      rm -f "$tmp"
    else
      mv "$tmp" "$dest"
      say "  merged harness entries into: $1"
    fi
  else
    rm -f "$tmp"
    warn "$1 is not valid JSON, so it was left alone. Merge $src/$1 into it by hand."
  fi
}
merge_json .mcp.json
if command -v jq >/dev/null 2>&1 && [ -f "$target/.mcp.json" ] &&
  [ "$(jq -S '.mcpServers.github' "$target/.mcp.json" 2>/dev/null)" != "$(jq -S '.mcpServers.github' "$src/.mcp.json")" ]; then
  warn ".mcp.json already defines a github server that differs from the harness's, so it was kept. The skills need issue artifacts: compare it with $src/.mcp.json."
fi
merge_json .claude/settings.json

if [ ! -e "$target/.codex/config.toml" ]; then
  mkdir -p "$target/.codex"
  cp "$src/.codex/config.toml" "$target/.codex/config.toml"
  say "  created: .codex/config.toml"
elif ! cmp -s "$src/.codex/config.toml" "$target/.codex/config.toml"; then
  warn ".codex/config.toml differs from the harness's and was left alone. Compare it with $src/.codex/config.toml and merge by hand."
fi

if [ -f "$target/.gitignore" ] && grep -qx '.claude/settings.local.json' "$target/.gitignore"; then
  :
else
  echo '.claude/settings.local.json' >> "$target/.gitignore"
  say "  ignored: .claude/settings.local.json"
fi

# --- Record what was installed ---------------------------------------------------
{
  echo "# Written by dyso-ai's install.sh. Rerun it to update; don't edit by hand."
  echo "version=$version"
  for s in $new_skills; do echo "skill=$s"; done
} > "$version_file"

say "Done: dyso-ai $version."
if [ -n "$warnings" ]; then
  echo "
Needs your attention:$warnings"
fi
echo "
Next: set GITHUB_PERSONAL_ACCESS_TOKEN, review the changes with git, and commit them."
