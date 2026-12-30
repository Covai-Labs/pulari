# புலரி · Pulari

[Open the calendar](https://pulari.covai.org/) · [Build status](https://github.com/Covai-Labs/pulari/actions)

தமிழ் மாதம், ஆங்கிலத் தேதி, சூரியன் மற்றும் நிலவின் உதயம், மறைவு, நிலவின் பிறைகள், கிரகணங்கள் ஆகியவற்றை இணையமின்றிப் பார்க்கலாம்.

Choose a Tamil month by clicking its name. Select a date to see local sunrise, sunset, daylight duration, moonrise, moonset and illumination. Click the year beside the sky events for eclipses, solstices and equinoxes. Choose a city or enter coordinates and an IANA time zone. Negative coordinates mean south or west.

The interface starts in Tamil with a default city matched from your device's time zone (falling back to Chennai). City and language preferences stay in the browser. No login, analytics or backend. Location permission is optional and requested only if you tap **Use current location** in the city picker to match the nearest bundled city locally on your device. Wait for the offline indicator in the footer before disconnecting. The app caches its fonts, code and city index. Browser storage can be cleared or evicted.

## Calculation conventions

- The **Tamil date for a given Gregorian date** follows a fixed Chennai reference (13.0827° N, 80.2707° E, sea level, UTC+05:30 extended across the range). Changing cities changes the local clock and sky events. Today follows the selected city's civil date.
- Swiss Ephemeris 2.10.03 with Moshier and Lahiri sidereal mode supplies the apparent geocentric solar crossings at multiples of 30°. A crossing strictly before Chennai sunset starts the month on that date. At or after sunset, the month starts the next day. Comparisons use unrounded times. The method panel flags crossings within five minutes of sunset.
- Each row in packages/core/data/months.json contains the Gregorian start, crossing timestamp and reference sunset timestamp. The final boundary closes Panguni. Coverage is Chithirai 1900 through Panguni ending 14 April 2101.
- Astronomy Engine 2.1.19 computes local events in the browser. Solar rise and set use the Sun's centre at −50 arcminutes, following the [USNO definition](https://aa.usno.navy.mil/faq/RST_defs). A flat horizon is assumed. Weather, terrain and actual elevation can shift observed times. Times use a 24-hour clock rounded to minutes. A dash indicates no event on the local date.
- Moon illumination is sampled halfway through the local day. Phase icons are schematic. Quarter events are timed separately. Eclipse cards use the local solar peak or lunar maximum when the relevant body is above the horizon at peak. Otherwise they report the global peak in the selected time zone. Partial visibility near the horizon is possible even when peak is below it.
- Historical and future dates are calculated estimates. Historical time zone information and future civil rules depend on the browser's time zone database.

## Validation

All 60 month starts from Chithirai 2022 through Panguni 2027 match the Tamil Nadu solar tables in the [IMD English editions for 2022–23 through 2025–26](https://packolkata.imd.gov.in/rashtriya-panchang-english.php) and the [2026–27 regional table](https://packolkata.imd.gov.in/panchang/en/regional-calendars). A spot check of the [28 April 2009 Gazette](https://stationeryprinting.tn.gov.in/extraordinary/2009/110-Ex-VI-2.pdf) also agrees on Chithirai 15. The [19 August 2026 Tamil Nadu Gazette](https://www.stationeryprinting.tn.gov.in/gazette/2026/33_II_2_2026.pdf) prints Aavani 2. This method gives Aavani 3 because the 17 August crossing was around 07:59 IST, well before sunset. The reason for the published difference remains unresolved. No overrides are applied. Other years have continuity checks and have not been exhaustively compared to publications.

The browser engine matched 713 of 730 Chennai rise/set times exactly at minute resolution from 14 April 2026 to 13 April 2027. All were within one minute. To repeat, save the [USNO annual tables](https://aa.usno.navy.mil/data/RS_OneYear) for 2026 and 2027 at the reference coordinates and offset, preserving fixed-width spacing. Run `npx tsx scripts/check-usno.ts 2026.txt 2027.txt`.

## Develop

Use Node 24 and npm.

```sh
npm ci
npm test
npm run dev
```

For offline checks, use `npm run build` and `npm run preview`. Only production builds install a service worker. Serve dist over HTTPS or localhost. Close existing app tabs to activate a waiting update.

To regenerate data and run the browser smoke test on Linux, use a Python virtual environment with Chrome installed. Set CHROME to override the executable path. The [GeoNames city export](https://download.geonames.org/export/dump/cities15000.zip) changes regularly.

```sh
python -m pip install pyswisseph==2.10.3.2 playwright==1.56.0 icalendar==7.3.3
python scripts/months.py
python scripts/cities.py cities15000.zip
npm run build
python -m unittest discover -s tests
python tests/check_feeds.py
python tests/browser.py
```

GitHub Actions runs unit tests, type checks, builds the site and checks navigation, preferences and offline reloads in Chrome. Passing builds on main deploy to GitHub Pages. Pull requests only run checks.

## License

Project code is [AGPL-3.0-only](LICENSE). Third-party data, fonts and libraries retain their own terms. See [credits](NOTICE.md) and the licenses bundled with each build.

## Calendar core

Import from `packages/core` in TypeScript, or use `packages/core/calendar` for dates without astronomy. No DOM or browser storage is required. Month identifiers use the spellings in `english`. The year is the Gregorian year in which Chithirai starts.

```ts
toTamilDate("2027-01-15") // { yearStart: 2026, month: "Thai", day: 1 }
toGregorianDate({ yearStart: 2026, month: "Thai", day: 1 }) // "2027-01-15"
getTamilMonth(2026, "Thai")
getTamilYear(2026)
getDayDetails("2027-01-15", chennai)
getNextOccurrence("Thai", 1, "2026-01-16") // inclusive search, null if exhausted
```

Conversions throw RangeError for invalid or out-of-range dates. Recurrence skips years missing the requested day.

Use **Convert date** below the grid to edit either calendar offline. For January 2027, choose the Chithirai year 2026–2027. Select **Show in calendar** to inspect that day.

**Share date** copies either the displayed dates or a link such as `?date=2027-01-15`. Links contain only the Gregorian date. Each reader keeps their own language and city. Invalid dates fall back to today.

## Calendar subscriptions

Select **Subscribe** below the grid. Paste a URL into your calendar app's subscription field for automatic updates, or download a one-time snapshot. The bilingual calendars are public, location-independent and transparent to free/busy scheduling.

| Feed | URL |
|---|---|
| Daily dates | https://pulari.covai.org/feeds/dates.ics |
| Month beginnings | https://pulari.covai.org/feeds/months.ics |
| Tamil Nadu government holidays | https://pulari.covai.org/feeds/holidays.ics |
| Full and new moons | https://pulari.covai.org/feeds/moon.ics |
| Global eclipse peaks | https://pulari.covai.org/feeds/eclipses.ics |
| Equinoxes and solstices | https://pulari.covai.org/feeds/seasons.ics |

For dates, months and astronomy, each production build generates the previous, current and next three UTC calendar years under `dist/feeds`. Pages also rebuilds monthly. Tamil dates use all-day entries. Astronomical instants use UTC so subscribers see local times. Eclipse visibility depends on location. Feed downloads need a network connection.

## Tamil Nadu holidays

Orange corners mark entries in the annual state lists. Choose **TN holidays** to browse a year, open its Gazette PDF or jump to a day. The dates stay fixed when you switch cities. The app labels bank-only closures separately and excludes them from the public holiday subscription.

Coverage follows the annual annexures for [2026, G.O. 708](https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf) and [2027, G.O. 613](https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf). District holidays, weekly closures and later amendments are outside these lists. Other years have no holiday data. To extend coverage, add the Gazette link and dated entries in `packages/core/holidays.ts`, then check the annual totals and feed tests against the new order.

CI checks the production ICS files with an independent parser. After deployment, the workflow compares the published feeds with the tested build.

## Android

Pulari ships an offline-first Android app (`org.covai.pulari`) built with Capacitor. All calendar data, fonts and the city index are bundled inside the APK, and `android.permission.INTERNET` is explicitly removed. Optional `ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION` permissions are used solely when you tap **Use current location** in the city picker to pick the nearest bundled city on-device. External links (Gazette PDFs and calendar feed downloads) open in the system browser.

- **Debug builds** use application ID `org.covai.pulari.debug` and are built automatically on every pull request by `.github/workflows/android.yml`. Download the `pulari-debug-apk` artifact and its SHA-256 checksum from the workflow run.
- **Local build** (requires JDK 21 and Android SDK with API 37):

```sh
npm ci
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

Minimum supported version is Android 8.0 (API 26). No analytics, tracking or Google Play Services are included.

## Print a calendar

Choose **Print** (அச்சிடு) below the calendar. Illustrated starts in portrait with the monthly painting. Classic uses the sunrise graphic and Minimal omits artwork. Browser printing before configuring a print job gives the selected Tamil month in A4 portrait. The large number is always the Tamil day. The smaller date underneath is the Gregorian reference. Select Tamil or Gregorian to set where each page starts.

- **Selected month** prints the month containing the selected date.
- **Full year** prints 12 sheets. Under Tamil, 2027–2028 runs from Chithirai through Panguni, 14 April 2027 to 13 April 2028.
- **Year on one page** uses compact grids with underlined holidays.
- **Custom dates** includes both endpoints and splits at month boundaries.

Choose Tamil, English or bilingual labels, A4 or A3, portrait or landscape. The app’s Tamil numeral preference carries over. Optional settings include monochrome, 10 mm extra space for top binding, moon quarters for the selected city and Tamil Nadu holidays (2026 and 2027 only).

Printing works offline. Match the paper size and orientation in the system print dialog, turn off browser headers and footers, then print or save as PDF.
