#!/usr/bin/env bash
# Renders an HTML file to a PNG of an exact size with a locally installed Chromium-based
# browser (Chrome, Edge, Brave or Chromium) in headless mode. No network, no npm install.
#
# Usage: render-html.sh <input.html>[#fragment] <output.png> <width> <height> [--scale N] [--transparent] [--scheme light|dark]
#   <input> can also be an http(s) URL, e.g. a local dev server: http://localhost:3000/
#   #fragment        passed to the page as location.hash (e.g. page.html#avatar)
#   --scale N        device pixel ratio (default 1); the PNG is width*N x height*N pixels
#   --transparent    keep the page background transparent (the page must not paint one)
#   --scheme light|dark   force prefers-color-scheme (default: the system setting)
#   An output ending in .pdf prints a PDF instead; the page sets its size with CSS @page.
#
# Set CHROME_PATH to pick a specific browser binary.
set -euo pipefail

usage() {
  sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//' >&2
  exit 2
}

[[ $# -ge 4 ]] || usage
input=$1 output=$2 width=$3 height=$4
fragment=""
if [[ $input == *#* ]]; then fragment="#${input#*#}"; input=${input%%#*}; fi
shift 4
scale=1 transparent=0 scheme=''
while [[ $# -gt 0 ]]; do
  case $1 in
    --scale) scale=${2:?--scale needs a number}; shift 2 ;;
    --transparent) transparent=1; shift ;;
    --scheme) scheme=${2:?--scheme needs light or dark}; shift 2 ;;
    *) usage ;;
  esac
done

is_url=0
[[ $input =~ ^https?:// ]] && is_url=1
[[ $is_url == 1 || -f $input ]] || { echo "No such file: $input" >&2; exit 1; }
[[ $width =~ ^[0-9]+$ && $height =~ ^[0-9]+$ ]] || { echo "Width and height must be whole numbers." >&2; exit 1; }

find_browser() {
  if [[ -n ${CHROME_PATH:-} ]]; then echo "$CHROME_PATH"; return; fi
  local candidates=(
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    "/Applications/Chromium.app/Contents/MacOS/Chromium"
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
    "/c/Program Files/Google/Chrome/Application/chrome.exe"
    "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
    "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe"
  )
  local c
  for c in "${candidates[@]}"; do [[ -x $c ]] && { echo "$c"; return; }; done
  for c in google-chrome google-chrome-stable chromium chromium-browser microsoft-edge brave-browser; do
    command -v "$c" >/dev/null 2>&1 && { command -v "$c"; return; }
  done
  return 1
}

browser=$(find_browser) || {
  cat >&2 <<'EOF'
No Chrome, Edge, Brave or Chromium found. Install one of them, or point CHROME_PATH at
its binary, e.g. CHROME_PATH="/path/to/chrome" bash render-html.sh ...
EOF
  exit 1
}

[[ $is_url == 1 ]] || abs_input=$(cd "$(dirname "$input")" && pwd)/$(basename "$input")
mkdir -p "$(dirname "$output")"
abs_output=$(cd "$(dirname "$output")" && pwd)/$(basename "$output")
profile=$(mktemp -d "${TMPDIR:-/tmp}/render-html.XXXXXX")
trap 'rm -rf "$profile"' EXIT

# Headless Chrome never lays a window out smaller than about 500 x 375 CSS px, and the size
# it does use can differ from --window-size. So the page always loads in an iframe of exactly
# width x height (its own, correct viewport: vw units and media queries work), placed at the
# top left of the window, and that area is captured.
if [[ $is_url == 1 ]]; then target="$input$fragment"; else target="file://$abs_input$fragment"; fi
# (A PDF is printed straight from the page, which sets its own @page size.)
if [[ $output != *.pdf ]]; then
  cat >"$profile/wrapper.html" <<EOF
<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;overflow:hidden;background:transparent}
iframe{display:block;border:0;width:${width}px;height:${height}px;background:transparent}
</style></head><body><iframe src="$target" allowtransparency="true"></iframe></body></html>
EOF
  target="file://$profile/wrapper.html"
fi

args=(
  --headless=new --disable-gpu --hide-scrollbars --no-first-run --no-default-browser-check
  --disable-extensions --mute-audio --user-data-dir="$profile"
  # Without this, new-headless Chrome reserves ~90px of the window for browser UI and the
  # bottom of the screenshot comes out blank.
  --start-fullscreen
  --force-device-scale-factor="$scale" --window-size="$width,$height"
  # Give web fonts and images time to load before the screenshot.
  --virtual-time-budget=5000
  # Keep a URL's page in the same process as the wrapper: virtual time doesn't reach a
  # cross-site iframe in another process, so a JavaScript app (React, Vue on a dev server)
  # would be captured before it renders, as a blank page.
  --disable-site-isolation-trials --disable-features=IsolateOrigins,site-per-process
)
if [[ $output == *.pdf ]]; then
  args+=(--print-to-pdf="$abs_output" --no-pdf-header-footer)
else
  args+=(--screenshot="$abs_output")
fi
[[ $transparent == 1 ]] && args+=(--default-background-color=00000000)
# prefers-color-scheme: Blink's setting is 0 = dark, 1 = light. Default: the system's.
[[ $scheme == dark ]] && args+=(--blink-settings=preferredColorScheme=0)
[[ $scheme == light ]] && args+=(--blink-settings=preferredColorScheme=1)

rm -f "$abs_output"
# Some Chrome builds (notably on macOS) write the screenshot but never exit, so wait for
# the file to appear and stop growing, then close the browser ourselves (60 s at most).
"$browser" "${args[@]}" "$target" >/dev/null 2>&1 &
pid=$!
for ((i = 0; i < 300; i++)); do
  if [[ -s $abs_output ]]; then
    before=$(wc -c <"$abs_output")
    sleep 0.3
    [[ $(wc -c <"$abs_output") == "$before" ]] && break
  fi
  kill -0 "$pid" 2>/dev/null || break
  sleep 0.2
done
kill "$pid" 2>/dev/null || true
pkill -f -- "--user-data-dir=$profile" 2>/dev/null || true
wait "$pid" 2>/dev/null || true
[[ -s $abs_output ]] || { echo "The browser did not write $output." >&2; exit 1; }

if [[ $output == *.pdf ]]; then
  echo "Wrote $output ($(wc -c <"$abs_output" | tr -d ' ') bytes)"
  exit 0
fi
# Report the real pixel size (PNG header: width and height at bytes 16-23).
read -r b1 b2 b3 b4 b5 b6 b7 b8 < <(od -An -tu1 -j16 -N8 "$abs_output" | tr -s ' \n' ' ') || true
echo "Wrote $output ($(((b1 << 24) + (b2 << 16) + (b3 << 8) + b4)) x $(((b5 << 24) + (b6 << 16) + (b7 << 8) + b8)) px, $(wc -c <"$abs_output" | tr -d ' ') bytes)"
