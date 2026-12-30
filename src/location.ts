import { chennai, type City } from "../packages/core/calendar";

const timezoneDefaults: Record<string, City> = {
  "Asia/Kolkata": chennai,
  "Asia/Calcutta": chennai,
  "Asia/Colombo": ["Colombo", "LK", 6.93548, 79.84868, "Asia/Colombo"],
  "Asia/Singapore": ["Singapore", "SG", 1.28967, 103.85007, "Asia/Singapore"],
  "Asia/Kuala_Lumpur": [
    "Kuala Lumpur",
    "MY",
    3.1412,
    101.68653,
    "Asia/Kuala_Lumpur",
  ],
  "Europe/London": ["London", "GB", 51.50853, -0.12574, "Europe/London"],
  "America/Toronto": ["Toronto", "CA", 43.65333, -79.38389, "America/Toronto"],
  "America/New_York": [
    "New York City",
    "US",
    40.71427,
    -74.00597,
    "America/New_York",
  ],
  "America/Chicago": ["Chicago", "US", 41.85003, -87.65005, "America/Chicago"],
  "America/Los_Angeles": [
    "Los Angeles",
    "US",
    34.05223,
    -118.24368,
    "America/Los_Angeles",
  ],
  "Australia/Sydney": [
    "Sydney",
    "AU",
    -33.86785,
    151.20732,
    "Australia/Sydney",
  ],
  "Australia/Melbourne": [
    "Melbourne",
    "AU",
    -37.814,
    144.96332,
    "Australia/Melbourne",
  ],
  "Asia/Dubai": ["Dubai", "AE", 25.07725, 55.30927, "Asia/Dubai"],
  "Europe/Paris": ["Paris", "FR", 48.85341, 2.3488, "Europe/Paris"],
  "Europe/Berlin": ["Berlin", "DE", 52.52437, 13.41053, "Europe/Berlin"],
  "Indian/Mauritius": [
    "Port Louis",
    "MU",
    -20.16194,
    57.49889,
    "Indian/Mauritius",
  ],
};

export function cityForTimezone(tz?: string): City {
  const zone = tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (zone && timezoneDefaults[zone]) || chennai;
}

export function nearestCity(lat: number, lon: number, cities: City[]): City {
  if (!cities.length) return chennai;
  const rad = Math.PI / 180;
  const lat1 = lat * rad;
  let best = cities[0];
  let bestDist = Infinity;
  for (const c of cities) {
    const dLat = (c[2] - lat) * rad;
    const dLon = (c[3] - lon) * rad;
    const sinLat = Math.sin(dLat / 2);
    const sinLon = Math.sin(dLon / 2);
    const a =
      sinLat * sinLat + Math.cos(lat1) * Math.cos(c[2] * rad) * sinLon * sinLon;
    const d = 2 * Math.asin(Math.min(1, Math.sqrt(a)));
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}
