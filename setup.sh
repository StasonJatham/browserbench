#!/usr/bin/env bash
# Installs every benchmark target. Idempotent: re-run after browser updates.
# Usage: ./setup.sh [--no-kitesurf]
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$PWD"
mkdir -p browsers dist results/logs

say() { printf '\n==> %s\n' "$*"; }
have() { command -v "$1" >/dev/null 2>&1; }
fetch() { # fetch <url> <dest>
  [ -s "$2" ] || curl -fsSL --retry 3 -o "$2" "$1"
}
brew_install() {
  if ! brew list --versions "$1" >/dev/null 2>&1; then say "Installing $1"; brew install "$1"; fi
}

if [[ "${1:-}" != "--no-kitesurf" ]]; then KITESURF=1; else KITESURF=0; fi

say "Node dependencies + Playwright browsers (Chromium, Firefox, WebKit)"
npm install --no-audit --no-fund
npx playwright install chromium firefox webkit

say "System Chrome (benchmarked via Playwright channel 'chrome')"
if [ -d "/Applications/Google Chrome.app" ]; then
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version
else
  brew_install --cask google-chrome
fi
echo "Note: Firefox is Playwright's Firefox build (stock Firefox cannot be driven by Playwright)."

say "Moli"
if [ ! -x browsers/moli/moli ]; then
  fetch https://github.com/lexmount/moli/releases/latest/download/moli-aarch64-apple-darwin.tar.gz dist/moli.tar.gz
  mkdir -p browsers/moli
  tar -xzf dist/moli.tar.gz -C browsers/moli
  cp "$(find browsers/moli -maxdepth 2 -type f -name moli | head -1)" browsers/moli/moli
  chmod +x browsers/moli/moli
fi
browsers/moli/moli --version

say "Obscura (render + stealth build)"
if [ ! -x browsers/obscura/obscura ]; then
  fetch https://github.com/h4ckf0r0day/obscura/releases/latest/download/obscura-aarch64-macos-stealth.tar.gz dist/obscura.tar.gz
  mkdir -p browsers/obscura
  tar -xzf dist/obscura.tar.gz -C browsers/obscura
  chmod +x browsers/obscura/obscura browsers/obscura/obscura-worker
fi
browsers/obscura/obscura --version

say "OxiBrowser (unsigned universal macOS build)"
if [ ! -x browsers/oxi/oxibrowser ]; then
  fetch https://github.com/project-oxi/oxibrowser/releases/latest/download/oxibrowser-unsigned.zip dist/oxi.zip
  mkdir -p browsers/oxi
  unzip -oq dist/oxi.zip -d browsers/oxi
  cp "$(find browsers/oxi -type f -name 'oxibrowser-unsigned' | head -1)" browsers/oxi/oxibrowser
  chmod +x browsers/oxi/oxibrowser
  xattr -d com.apple.quarantine browsers/oxi/oxibrowser 2>/dev/null || true
fi
browsers/oxi/oxibrowser --version

say "Browserr (Servo engine + Python SDK)"
if [ ! -x browsers/browserr/engine ]; then
  URL=$(curl -fsSL https://api.github.com/repos/Omodaka9375/browserr/releases/latest \
    | python3 -c 'import json,sys; print([a["browser_download_url"] for a in json.load(sys.stdin)["assets"] if "macos-arm64" in a["name"]][0])')
  fetch "$URL" dist/browserr.tar.gz
  mkdir -p browsers/browserr
  tar -xzf dist/browserr.tar.gz -C browsers/browserr
  chmod +x browsers/browserr/engine
fi
browsers/browserr/engine --version
if ! have python3.12 && ! have python3.13; then
  echo "WARN: Browserr SDK needs Python 3.10+; install python3.12 (e.g. brew install python@3.12)" >&2
fi

if [ "$KITESURF" = "1" ]; then
  say "Kitesurf prerequisites (Bazel, GNU tar, pnpm)"
  brew_install bazelisk
  brew_install gnu-tar
  have pnpm || brew_install pnpm

  say "Kitesurf source + dependencies"
  [ -d kitesurf-src ] || git clone --depth 1 https://github.com/cloudflare/kitesurf.git kitesurf-src
  (cd kitesurf-src && pnpm install --frozen-lockfile)

  if curl -fsS --max-time 2 http://127.0.0.1:8787/json/version >/dev/null 2>&1; then
    echo "Kitesurf already running on :8787"
  else
    say "Building + starting Kitesurf (first build takes 10-30 min; log: results/kitesurf-dev.log)"
    (cd kitesurf-src && PATH="/opt/homebrew/opt/gnu-tar/libexec/gnubin:$PATH" \
      nohup pnpm run dev >> ../results/kitesurf-dev.log 2>&1 & echo $! > ../results/kitesurf.pid)
    for i in $(seq 1 180); do
      if curl -fsS --max-time 2 http://127.0.0.1:8787/json/version >/dev/null 2>&1; then break; fi
      sleep 5
    done
    curl -fsS http://127.0.0.1:8787/json/version | head -c 300; echo
  fi
fi

say "Verification"
printf 'chrome: '; "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version
printf 'firefox (playwright): '; node -e "import('playwright').then(async ({firefox})=>{const b=await firefox.launch();console.log(await b.version());await b.close()})"
printf 'webkit (playwright): '; node -e "import('playwright').then(async ({webkit})=>{const b=await webkit.launch();console.log(await b.version());await b.close()})"
printf 'moli: '; browsers/moli/moli --version
printf 'obscura: '; browsers/obscura/obscura --version
printf 'oxi: '; browsers/oxi/oxibrowser --version
printf 'browserr: '; browsers/browserr/engine --version
if [ "$KITESURF" = "1" ]; then printf 'kitesurf: '; curl -fsS http://127.0.0.1:8787/json/version; echo; fi

rm -rf dist

echo
echo "Ready. Smoke test:  npm test"
echo "Full benchmark:     npm run bench -- --plan bench/plan.json"
echo "Report:             npm run report"
