#!/bin/sh
# Make a site-sized team logo: scripts/team_logo.sh <downloaded image> <output .webp>
# Fits the image in 512x512 and saves it as WebP (needs cwebp, from Homebrew's webp).
set -e
tmp="$(mktemp -t team-logo).png"
sips -s format png -Z 512 "$1" --out "$tmp" >/dev/null
cwebp -quiet -q 85 "$tmp" -o "$2"
rm -f "$tmp"
