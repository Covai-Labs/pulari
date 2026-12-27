"""Convert a GeoNames cities15000.zip download to an offline search index."""
import json
import sys
import zipfile
from pathlib import Path

with zipfile.ZipFile(sys.argv[1]) as archive:
    rows = [line.decode().split('\t') for line in archive.open('cities15000.txt')]
rows.sort(key=lambda row: -int(row[14]))
cities = [[r[2], r[8], float(r[4]), float(r[5]), r[17]] for r in rows if r[17]]
Path('public/cities.json').write_text(json.dumps(cities, separators=(',', ':'))+'\n')
print(len(cities))
