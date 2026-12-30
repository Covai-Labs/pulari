export type DocSlug = "methods" | "datasets" | "privacy" | "terms";

export interface DocLink {
  label: string;
  href: string;
  note?: string;
}

export interface DocSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  links?: DocLink[];
}

export interface DocPage {
  slug: DocSlug;
  navLabel: string;
  title: string;
  summary: string;
  updated: string;
  sections: DocSection[];
}

const repo = "https://github.com/Covai-Labs/pulari";
const site = "https://pulari.covai.org";

export const docPages: DocPage[] = [
  {
    slug: "methods",
    navLabel: "Methods",
    title: "Calculation Methods & Validation",
    summary:
      "How Pulari determines Tamil solar months, local sky events, and where calculated estimates differ from published tables.",
    updated: "2026-12-30",
    sections: [
      {
        heading: "Tamil solar months",
        paragraphs: [
          "The Tamil date for a given Gregorian date uses a fixed Chennai reference (13.0827° N, 80.2707° E, sea level, UTC+05:30 extended across the full range). Changing cities updates the local clock and sky events, while today follows the selected city's civil date.",
          "Month boundaries are computed with Swiss Ephemeris 2.10.03 (Moshier ephemeris, Lahiri sidereal mode) for apparent geocentric solar crossings at multiples of 30°. If the crossing occurs strictly before Chennai sunset, the month starts that day; at or after sunset, it starts the next day. Comparisons use unrounded timestamps, and the in-app method view flags crossings within five minutes of sunset.",
          "Coverage runs from Chithirai 1900 through Panguni ending 14 April 2101. Historical and future dates outside published comparisons are calculated estimates.",
        ],
      },
      {
        heading: "Local sky events",
        paragraphs: [
          "Astronomy Engine 2.1.19 computes sunrise, sunset, daylight duration, moonrise, moonset, and moon illumination directly in the browser or Android app with no backend.",
          "Solar rise and set use the Sun's centre at −50 arcminutes (USNO definition) assuming a flat horizon. Weather, terrain, and elevation can shift observed times. Times use a 24-hour clock rounded to minutes; a dash indicates no event on that local date.",
          "Moon illumination is sampled halfway through the local day. Phase icons are schematic, while quarter events are timed separately. Eclipse cards show the local peak when the relevant body is above the horizon at peak; otherwise they report the global peak in the selected time zone.",
        ],
        links: [
          {
            label: "USNO rise, set, and twilight definitions",
            href: "https://aa.usno.navy.mil/faq/RST_defs",
          },
        ],
      },
      {
        heading: "Validation & open differences",
        paragraphs: [
          "All 60 month starts from Chithirai 2022 through Panguni 2027 match the Tamil Nadu solar tables in the IMD English editions (2022–23 through 2025–26) and the 2026–27 regional table. A spot check of the 28 April 2009 Tamil Nadu Gazette also agrees on Chithirai 15.",
          "One published difference remains unresolved: the 19 August 2026 Tamil Nadu Gazette prints Aavani 2, while this method gives Aavani 3 because the 17 August crossing occurred around 07:59 IST, well before sunset. No manual overrides are applied.",
          "From 14 April 2026 to 13 April 2027, the browser engine matched 713 of 730 Chennai sunrise/sunset times exactly at minute resolution; all 730 were within one minute of the USNO annual tables.",
        ],
        links: [
          {
            label: "Open validation issues",
            href: `${repo}/blob/main/validation/OPEN_ISSUES.md`,
          },
          {
            label: "Validation report",
            href: `${repo}/blob/main/validation/REPORT.md`,
          },
        ],
      },
    ],
  },
  {
    slug: "datasets",
    navLabel: "Datasets",
    title: "Datasets & Downloads",
    summary:
      "Core calendar tables, city index, subscribable iCalendar feeds, and official government source documents used by Pulari.",
    updated: "2026-12-30",
    sections: [
      {
        heading: "Core data files",
        paragraphs: [
          "The web app and Android APK bundle these files so everyday calendar lookups and sky calculations work offline.",
        ],
        links: [
          {
            label: "months.json — Tamil month boundaries (1900–2101)",
            href: `${repo}/blob/main/packages/core/data/months.json`,
            note: "Gregorian start, solar crossing timestamp, and reference Chennai sunset.",
          },
          {
            label: "holidays.ts — Sourced Tamil Nadu holiday entries (2026–2027)",
            href: `${repo}/blob/main/packages/core/holidays.ts`,
          },
          {
            label: "cities.json — Bundled city index",
            href: `${site}/cities.json`,
            note: "Derived from GeoNames cities15000 export (CC BY).",
          },
          {
            label: "GeoNames cities15000 source dump",
            href: "https://download.geonames.org/export/dump/cities15000.zip",
            note: "Updated upstream regularly.",
          },
        ],
      },
      {
        heading: "Calendar subscription feeds (.ics)",
        paragraphs: [
          "Public, bilingual iCalendar feeds covering the previous, current, and next three UTC calendar years. Paste any URL into your calendar app or download a snapshot when online.",
        ],
        links: [
          {
            label: "All events (combined feed)",
            href: `${site}/feeds/all.ics`,
            note: "Daily Tamil dates, holidays, full/new moons, eclipses, and seasons (no duplicates).",
          },
          { label: "Daily Tamil dates", href: `${site}/feeds/dates.ics` },
          { label: "Month beginnings", href: `${site}/feeds/months.ics` },
          {
            label: "Tamil Nadu public holidays",
            href: `${site}/feeds/holidays.ics`,
            note: "Excludes bank-only closures.",
          },
          { label: "Full and new moons", href: `${site}/feeds/moon.ics` },
          { label: "Global eclipse peaks", href: `${site}/feeds/eclipses.ics` },
          {
            label: "Equinoxes and solstices",
            href: `${site}/feeds/seasons.ics`,
          },
        ],
      },
      {
        heading: "Official references & government orders",
        links: [
          {
            label: "Tamil Nadu 2026 Holidays — G.O. 708 (Gazette PDF)",
            href: "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
          },
          {
            label: "Tamil Nadu 2027 Holidays — G.O. 613 (Gazette PDF)",
            href: "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
          },
          {
            label: "IMD Rashtriya Panchang (English editions)",
            href: "https://packolkata.imd.gov.in/rashtriya-panchang-english.php",
          },
          {
            label: "IMD Regional Calendars (2026–27)",
            href: "https://packolkata.imd.gov.in/panchang/en/regional-calendars",
          },
          {
            label: "USNO annual rise/set tables",
            href: "https://aa.usno.navy.mil/data/RS_OneYear",
          },
        ],
      },
    ],
  },
  {
    slug: "privacy",
    navLabel: "Privacy",
    title: "Privacy Policy",
    summary:
      "Pulari is designed to be private and offline-first. No accounts, analytics, or ads are used; location access is strictly opt-in and stays on your device.",
    updated: "2026-12-30",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "Pulari does not collect, transmit, sell, or share personal information. There are no user accounts, cookies, advertising SDKs, analytics trackers, or backend servers.",
        ],
      },
      {
        heading: "On-device preferences & optional location",
        paragraphs: [
          "Your selected city, custom coordinates, language, numeral style, week start day, and painting display preference are stored locally on your device using browser local storage. You can clear them at any time through your browser or Android app storage settings.",
          "On first visit, Pulari picks a default city from your device's time zone (falling back to Chennai) without requesting any permission. If you tap \"Use current location\" in the city picker, your browser or Android device requests location permission to match the nearest city in the bundled index locally on your device. Coordinates are never transmitted, logged, or stored beyond the selected city. Sharing a date link includes only the Gregorian date query parameter (for example, ?date=2027-01-15); your city and language are never included.",
        ],
      },
      {
        heading: "Offline web app & Android permissions",
        paragraphs: [
          "On the web, after the first successful load, a service worker caches the app code, fonts, artwork, and city index on your device so the calendar works offline. Hosting infrastructure (GitHub Pages) may keep standard server access logs when serving web pages or .ics feed downloads.",
          "The Android app (org.covai.pulari) bundles all calendar data, fonts, and the city index inside the APK and explicitly removes android.permission.INTERNET. Optional location permissions (ACCESS_COARSE_LOCATION and ACCESS_FINE_LOCATION) are requested only when you tap \"Use current location\" to select the nearest bundled city offline. External links such as Gazette PDFs, GitHub repositories, and calendar feed downloads open in your system browser only when you tap them.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    navLabel: "Terms",
    title: "Terms & Licenses",
    summary:
      "Open-source licensing, third-party attributions, artwork notice, and accuracy disclaimers for Pulari.",
    updated: "2026-12-30",
    sections: [
      {
        heading: "Source code license",
        paragraphs: [
          "Pulari's source code is licensed under the GNU Affero General Public License v3.0 only (AGPL-3.0-only). You may inspect, modify, and redistribute the code under the terms of that license.",
        ],
        links: [
          {
            label: "Pulari repository on GitHub",
            href: repo,
          },
          {
            label: "AGPL-3.0 License text",
            href: `${repo}/blob/main/LICENSE`,
          },
          {
            label: "Bundled third-party licenses",
            href: "./licenses.txt",
          },
        ],
      },
      {
        heading: "Third-party data & artwork",
        list: [
          "City names and coordinates are derived from GeoNames (CC BY).",
          "Astronomical calculations use Swiss Ephemeris 2.10.03 (offline month table generation) and Astronomy Engine 2.1.19 (in-browser calculations).",
          "Fonts use Noto Sans Tamil and Noto Serif Tamil.",
          "The twelve monthly paintings are provided separately from the code license; no rights in the artwork are inferred from AGPL-3.0-only. Redistribution rights should be confirmed before republishing the artwork independently.",
        ],
        links: [
          {
            label: "NOTICE.md",
            href: `${repo}/blob/main/NOTICE.md`,
          },
          {
            label: "CREDITS.md (artwork notice)",
            href: `${repo}/blob/main/CREDITS.md`,
          },
        ],
      },
      {
        heading: "Accuracy & disclaimer",
        paragraphs: [
          "Pulari is provided as-is without warranty of any kind. Calculated Tamil dates, holiday lists, and sky times are provided for everyday reference only and may differ from official government gazettes, regional panchangs, or observed local conditions.",
          "Tamil Nadu holiday lists currently cover 2026 and 2027 annual government orders only. District holidays, weekly closures, and subsequent amendments are not included; missing coverage does not indicate a working day.",
        ],
      },
    ],
  },
];

export const docBySlug: Record<DocSlug, DocPage> = {
  methods: docPages[0],
  datasets: docPages[1],
  privacy: docPages[2],
  terms: docPages[3],
};
