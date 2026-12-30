#!/usr/bin/env bash
set -eu
mkdir -p src/art
for month in Chithirai Vaikasi Aani Aadi Aavani Purattasi Aippasi Karthigai Margazhi Thai Maasi Panguni; do
  master=$month
  if [[ $month == Margazhi ]]; then master=Markazhi; fi
  for spec in 648:78 1080:81 2160:78; do
    magick "${1:-.scratch/masters/Clean}/$master.png" -colorspace sRGB -strip \
      -resize "${spec%:*}x>" -quality "${spec#*:}" "src/art/$month-${spec%:*}.webp"
  done
done
