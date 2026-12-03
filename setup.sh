#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

BASE=chromium,firefox,webkit
EXTRA=moli,obscura,oxi,browserr
ALL="$BASE,chrome,$EXTRA,kitesurf"
selected="$BASE"

usage() {
  cat <<'HELP'
Usage: ./setup.sh [--browsers chromium,firefox,webkit | --all]

Installs locked Playwright dependencies and selected browser builds on macOS.
The optional native browser downloads and Kitesurf require Apple Silicon.
System Chrome, when selected, must already be installed.
HELP
}

case "${1:-}" in
  "") ;;
  -h|--help) usage; exit 0 ;;
  --browsers) [[ $# == 2 && -n "$2" ]] || { usage >&2; exit 2; }; selected=$2; shift ;;
  --all) selected="$ALL" ;;
  --no-kitesurf) selected="$BASE,chrome,$EXTRA" ;;
  *) usage >&2; exit 2 ;;
esac
[[ $# -le 1 ]] || { usage >&2; exit 2; }

die() { printf 'Setup: %s\n' "$*" >&2; exit 1; }
require() { command -v "$1" >/dev/null 2>&1 || die "Install $1 and add it to PATH."; }
includes() { [[ ",$selected," == *",$1,"* ]]; }

[[ "$(uname -s)" == Darwin ]] || die "This benchmark setup currently supports macOS."
require node
require npm
node -e 'if (Number(process.versions.node.split(".")[0]) < 26) process.exit(1)' || die "Node.js 26 or newer is required. The recommended version is in .nvmrc."
[[ "$selected" != ,* && "$selected" != *, && "$selected" != *,,* ]] || die "Expected a comma-separated browser list."
node --input-type=module -e '
  import { validateBrowsers } from "./bench/config.mjs";
  try { validateBrowsers(process.argv[1].split(",")); }
  catch (error) { console.error(error.message); process.exit(1); }
' "$selected"
IFS=, read -ra browser_list <<< "$selected"
playwright=()
has_native=false
for name in "${browser_list[@]}"; do
  case "$name" in
    chromium|firefox|webkit) playwright+=("$name") ;;
    chrome) [[ -x '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' ]] || die "Install system Google Chrome in /Applications before selecting chrome." ;;
    moli|obscura|oxi|browserr|kitesurf) has_native=true ;;
    *) die "Unknown browser: $name" ;;
  esac
done
if "$has_native"; then
  [[ "$(uname -m)" == arm64 ]] || die "These optional browser builds require Apple Silicon."
fi
if includes browserr; then
  require "${PYTHON:-python3.12}"
  "${PYTHON:-python3.12}" -c 'import sys; sys.exit(sys.version_info < (3, 10))' || die "Browserr requires Python 3.10 or newer."
fi
if includes kitesurf; then
  require git
  require pnpm
  require bazelisk
  require brew
  gnu_tar_dir="$(brew --prefix gnu-tar)/libexec/gnubin"
  [[ -x "$gnu_tar_dir/tar" ]] || die "Kitesurf requires GNU tar. Install it with brew install gnu-tar."
fi

npm ci --no-audit --no-fund
if includes chromium || includes firefox || includes webkit; then
  ./node_modules/.bin/playwright install "${playwright[@]}"
fi

staging=
cleanup() { if [[ -n "$staging" ]]; then rm -rf "$staging"; fi; }
trap cleanup EXIT
mkdir -p browsers
while IFS=$'\t' read -r name repo tag asset digest; do
  includes "$name" || continue
  case "$name" in
    browserr) binary=engine ;;
    oxi) binary=oxibrowser ;;
    *) binary=$name ;;
  esac
  dest="browsers/$name"
  if [[ -e "$dest" ]]; then
    [[ -x "$dest/$binary" ]] || die "$dest exists without the expected executable. Move it aside and retry."
    actual=$("$dest/$binary" --version) || die "$dest/$binary could not start."
    [[ "$actual" == *" ${tag#v}" || "$actual" == "${tag#v}" ]] || die "$dest has $actual. Move it aside to install $tag."
    if [[ ! -f "$dest/.renderbench-release" ]]; then
      printf '%s\n' "Using existing $actual. Its installation has no verified archive receipt."
    fi
    continue
  fi
  staging=$(mktemp -d "$PWD/browsers/.setup-$name.XXXXXXXX")
  mkdir "$staging/payload"
  printf 'Installing %s %s\n' "$name" "$tag"
  url="https://github.com/$repo/releases/download/$tag/$asset"
  curl -fsSL --retry 3 --proto '=https' -o "$staging/$asset" "$url"
  printf '%s  %s\n' "$digest" "$staging/$asset" | shasum -a 256 -c -
  case "$asset" in
    *.zip)
      unzip -q "$staging/$asset" -d "$staging/payload"
      cp "$staging/payload/dist/oxibrowser-unsigned" "$staging/payload/$binary"
      ;;
    *.tar.gz)
      tar -xzf "$staging/$asset" -C "$staging/payload"
      if [[ "$name" == moli ]]; then
        cp "$staging/payload/moli-$tag-aarch64-apple-darwin/moli" "$staging/payload/$binary"
      fi
      ;;
  esac
  chmod +x "$staging/payload/$binary"
  printf '%s\n%s\n' "$url" "$digest" > "$staging/payload/.renderbench-release"
  mv "$staging/payload" "$dest"
  cleanup
  staging=
done < bench/browser-assets.tsv

check="$selected"
if includes kitesurf; then
  revision=1c9fd88290f4e706e17e56a4e8c2c19474b1dc0a
  if [[ ! -e kitesurf-src ]]; then
    staging=$(mktemp -d "$PWD/.setup-kitesurf.XXXXXXXX")
    git -C "$staging" init -q
    git -C "$staging" remote add origin https://github.com/cloudflare/kitesurf.git
    git -C "$staging" fetch --depth 1 origin "$revision"
    git -C "$staging" checkout --detach FETCH_HEAD
    mv "$staging" kitesurf-src
    staging=
  fi
  [[ "$(git -C kitesurf-src rev-parse HEAD)" == "$revision" && -z "$(git -C kitesurf-src status --porcelain --untracked-files=no)" ]] ||
    die "kitesurf-src must be clean at $revision. Move the existing checkout aside to install the pinned revision."
  [[ "$(pnpm --dir kitesurf-src --version)" == 9.15.4 ]] || die "Kitesurf requires pnpm 9.15.4 in its checkout."
  pnpm --dir kitesurf-src install --frozen-lockfile
  check=$(printf '%s\n' "$selected" | tr ',' '\n' | awk '$0 != "kitesurf"' | paste -sd, -)
  printf '\nStart Kitesurf in a separate terminal with:\n  PATH="%s:$PATH" pnpm --dir kitesurf-src run dev\n' "$gnu_tar_dir"
  printf 'Then verify the running endpoint with node bench/doctor.mjs --browsers kitesurf.\n'
fi
if [[ -n "$check" ]]; then
  node bench/doctor.mjs --browsers "$check"
fi
