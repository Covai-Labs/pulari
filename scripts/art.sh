#!/usr/bin/env bash
set -eu
# Rebuild the four approved-for-prototyping images from local masters.
for month in Chithirai Vaikasi Aavani Karthigai; do
  for spec in 648:78 1080:81 2160:78; do
    magick "${1:-.scratch/masters/Art}/$month.png" -colorspace sRGB -strip \
      -resize "${spec%:*}x>" -quality "${spec#*:}" "src/art/$month-${spec%:*}.webp"
  done
done
