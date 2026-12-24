#!/usr/bin/env bash
# Joins the files in src/app/ in name order, then builds index.html (the real app) and preview.html (same app with sample data)
set -euo pipefail
cd "$(dirname "$0")"
VER=${VER:-$(date -u +%Y.%m.%d-%H%M)}
app() { cat src/app/* | sed "s/__APP_VERSION__/$VER/g"; }
# What the page may do: run only its own script (known by its fingerprint) and talk only to its own site and the friends database.
# If the script changes, so does the fingerprint, so always build with this file. Line ends are evened out first, as browsers do.
DB=$(grep -o "https://[a-z0-9]*\.supabase\.co" src/app/45-friends.js | head -1)
print_of() { printf "'sha256-%s'" "$(tr -d '\r' | openssl dgst -sha256 -binary | base64)"; }
script() { app | tr -d '\r' | awk '/^<\/script>$/{on=0} on{print} /^<script>$/{on=1; printf "\n"}'; }
policy() { printf '<meta http-equiv="Content-Security-Policy" content="default-src '"'none'"'; script-src %s; style-src '"'self' 'unsafe-inline'"'; font-src '"'self'"'; img-src '"'self'"' data: blob:; connect-src '"'self'"' %s; manifest-src '"'self'"'; worker-src '"'self'"'; base-uri '"'none'"'; form-action '"'none'"'">\n<meta name="referrer" content="same-origin">\n' "$1" "$DB"; }
OWN=$(script | print_of)
{
cat <<'HEAD'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
HEAD
policy "$OWN"
cat <<'HEAD'
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0f0d0c">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Codex">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" href="icons/icon-192.png">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}[hidden]{display:none!important}img{max-width:100%}</style>
</head>
<body>
HEAD
app
printf '\n</body>\n</html>\n'
} > index.html
{ printf '<!doctype html>\n<meta charset="utf-8">\n'; policy "$OWN $(printf 'window.XP_DEMO=true' | print_of)"; printf '<meta name="viewport" content="width=device-width, initial-scale=1">\n<script>window.XP_DEMO=true</script>\n'; app; } > preview.html
sed "s/__APP_VERSION__/$VER/g" src/sw.js > sw.js
printf '{"version":"%s"}\n' "$VER" > version.json
touch .nojekyll
echo "built version $VER"
