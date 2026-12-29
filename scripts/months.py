"""Generate Chennai Tamil solar month starts using pyswisseph==2.10.3.2."""
import datetime as dt
import json
from pathlib import Path
import swisseph as swe

IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
CHENNAI = (80.2707, 13.0827, 0)
swe.set_sid_mode(swe.SIDM_LAHIRI)


def local(jd):
    return dt.datetime.fromtimestamp((jd - 2440587.5) * 86400, IST)


def start(day, crossing, sunset):
    return day if crossing < sunset else day + dt.timedelta(days=1)


def generate():
    rows = []
    for i in range(201 * 12 + 1):
        year, sign = 1900 + i // 12, i % 12
        jd = swe.solcross_ut(sign * 30, swe.julday(year, 4, 1),
                             swe.FLG_MOSEPH | swe.FLG_SIDEREAL)
        day = local(jd).date()
        code, times = swe.rise_trans_true_hor(
            swe.julday(day.year, day.month, day.day, -5.5),
            swe.SUN, swe.CALC_SET | swe.BIT_DISC_CENTER | swe.BIT_NO_REFRACTION,
            CHENNAI, 0, 0, -50 / 60, swe.FLG_MOSEPH)
        assert code == 0
        sunset = times[0]
        date = start(day, jd, sunset)
        if rows:
            assert 29 <= (date - dt.date.fromisoformat(rows[-1][0])).days <= 32
        rows.append([date.isoformat(), local(jd).isoformat(timespec='seconds'),
                     local(sunset).isoformat(timespec='seconds')])
    return rows


if __name__ == '__main__':
    today = dt.date(2026, 4, 14)
    for delta in (-1e-8, 0, 1e-8):
        assert start(today, 1 + delta, 1) == today + dt.timedelta(days=int(delta >= 0))
    path = Path(__file__).resolve().parents[1] / 'packages/core/data/months.json'
    path.write_text('[\n' + ',\n'.join(map(json.dumps, generate())) + '\n]\n')
