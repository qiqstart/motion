#!/usr/bin/env bash
# Compare or parse collaboration protocol versions (sort -V, so 1.9 < 1.10 < 1.17).
# Usage:
#   scripts/protocol-version-compare.sh lt <a> <b>          # exit 0 if a < b
#   scripts/protocol-version-compare.sh parse-body [file]   # PR body on stdin or file; print version or nothing
#   scripts/protocol-version-compare.sh message --template-ver <v> [--pr-ver <v>]
#   scripts/protocol-version-compare.sh check --template-ver <v> [--pr-ver <v>|--pr-body-file <f>] [--strict false]
# Exit: 0 if current/newer, or behind/missing and not strict; 1 if behind/missing and strict; 2 on usage error.
set -uo pipefail

usage() { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; }

ver_lt() {
  [ -n "$1" ] && [ -n "$2" ] && [ "$1" != "$2" ] && [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | head -1)" = "$1" ]
}

parse_body() {
  # First "Collaboration version: X" only. Allows 1, 1.9, 1.17.
  local body
  if [ $# -ge 1 ]; then body=$(cat -- "$1") || return 2; else body=$(cat) || return 2; fi
  printf '%s\n' "$body" | grep -m1 -oE 'Collaboration version:[[:space:]]*[0-9]+([.][0-9]+)*' \
    | grep -oE '[0-9]+([.][0-9]+)*$' || true
}

is_strict() {
  case "$(printf '%s' "${1:-}" | tr '[:upper:]' '[:lower:]')" in
    true|yes|1|on) return 0 ;;
    *) return 1 ;;
  esac
}

message() {
  local tver=$1 prver=${2:-}
  [ -n "$prver" ] || prver=none
  printf 'Protocol is now %s; read PROTOCOL_CHANGES.md entries newer than %s and update the PR'\''s Collaboration version line.\n' "$tver" "$prver"
}

cmd=${1:-}
[ -n "$cmd" ] || { usage >&2; exit 2; }
shift || true
case $cmd in
  -h|--help) usage; exit 0 ;;
  lt)
    [ $# -eq 2 ] || { echo "usage: $0 lt <a> <b>" >&2; exit 2; }
    ver_lt "$1" "$2"
    ;;
  parse-body)
    [ $# -le 1 ] || { echo "usage: $0 parse-body [file]" >&2; exit 2; }
    parse_body "$@"
    ;;
  message)
    tver= prver=
    while [ $# -gt 0 ]; do
      case $1 in
        --template-ver) tver=$2; shift ;;
        --pr-ver) prver=$2; shift ;;
        *) echo "unknown arg: $1" >&2; exit 2 ;;
      esac
      shift
    done
    [ -n "$tver" ] || { echo "message: --template-ver is required" >&2; exit 2; }
    message "$tver" "$prver"
    ;;
  check)
    tver= prver= bodyfile= strict=false
    while [ $# -gt 0 ]; do
      case $1 in
        --template-ver) tver=$2; shift ;;
        --pr-ver) prver=$2; shift ;;
        --pr-body-file) bodyfile=$2; shift ;;
        --strict) strict=$2; shift ;;
        *) echo "unknown arg: $1" >&2; exit 2 ;;
      esac
      shift
    done
    [ -n "$tver" ] || { echo "check: --template-ver is required" >&2; exit 2; }
    if [ -n "$bodyfile" ]; then
      prver=$(parse_body "$bodyfile") || exit 2
    fi
    if [ -z "$prver" ] || ver_lt "$prver" "$tver"; then
      message "$tver" "$prver"
      if is_strict "$strict"; then exit 1; fi
      exit 0
    fi
    exit 0
    ;;
  *) usage >&2; exit 2 ;;
esac
