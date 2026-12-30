"""Parse production artifacts independently of the TypeScript generator."""
from datetime import date, datetime, timedelta
from pathlib import Path

from icalendar import Calendar

root = Path("dist/feeds")
all_day = {"dates", "months", "holidays"}
expected = all_day | {"all", "moon", "eclipses", "seasons"}
assert {p.stem for p in root.glob("*.ics")} == expected
seen = set()
counts = {}
for name in sorted(expected):
    calendar = Calendar.from_ical((root / f"{name}.ics").read_bytes())
    entries = calendar.walk("VEVENT")
    assert entries and not calendar.errors, name
    counts[name] = len(entries)
    for event in entries:
        uid = str(event["UID"])
        assert not event.errors and uid not in seen, uid
        seen.add(uid)
        assert " · " in event["SUMMARY"], uid
        start = event.decoded("DTSTART")
        if name in all_day:
            assert type(start) is date, uid
            assert event.decoded("DTEND") == start + timedelta(days=1), uid
        elif name == "all":
            if type(start) is date:
                assert event.decoded("DTEND") == start + timedelta(days=1), uid
            else:
                assert isinstance(start, datetime) and start.utcoffset() == timedelta(0), uid
        else:
            assert isinstance(start, datetime) and start.utcoffset() == timedelta(0), uid
    print(name, len(entries))
assert counts["all"] == (
    counts["dates"]
    + counts["holidays"]
    + counts["moon"]
    + counts["eclipses"]
    + counts["seasons"]
)
