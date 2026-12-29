// Annual Tamil Nadu Gazette annexures. Dates are civil dates, independent
// of the calculated Tamil month and the viewer's time zone.
export const gazettes = {
  "2026":
    "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
  "2027":
    "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
};
export type HolidayYear = keyof typeof gazettes;
export const holidayYears = Object.keys(gazettes) as HolidayYear[];
const names = {
  newYear: ["ஆங்கிலப் புத்தாண்டு", "New Year's Day"],
  pongal: ["பொங்கல்", "Pongal"],
  valluvar: ["திருவள்ளுவர் நாள்", "Thiruvalluvar Day"],
  farmers: ["உழவர் திருநாள்", "Uzhavar Thirunal"],
  republic: ["குடியரசு நாள்", "Republic Day"],
  poosam: ["தைப்பூசம்", "Thai Poosam"],
  telugu: ["தெலுங்குப் புத்தாண்டு", "Telugu New Year"],
  ramzan: ["ரமலான்", "Eid al-Fitr"],
  mahaveer: ["மகாவீர் ஜெயந்தி", "Mahaveer Jayanthi"],
  accounts: [
    "வங்கிக் கணக்கு முடிப்பு (வங்கிகளுக்கு மட்டும்)",
    "Annual accounts closing (banks only)",
  ],
  friday: ["புனித வெள்ளி", "Good Friday"],
  tamil: [
    "தமிழ்ப் புத்தாண்டு / அம்பேத்கர் பிறந்த நாள்",
    "Tamil New Year / Ambedkar Jayanti",
  ],
  may: ["மே தினம்", "May Day"],
  bakrid: ["பக்ரீத்", "Bakrid"],
  muharram: ["மொகரம்", "Muharram"],
  independence: ["விடுதலை நாள்", "Independence Day"],
  milad: ["மிலாது நபி", "Milad-un-Nabi"],
  krishna: ["கிருஷ்ண ஜெயந்தி", "Krishna Jayanthi"],
  vinayakar: ["விநாயகர் சதுர்த்தி", "Vinayakar Chathurthi"],
  gandhi: ["காந்தி ஜெயந்தி", "Gandhi Jayanti"],
  ayutha: ["ஆயுத பூஜை", "Ayudha Puja"],
  vijaya: ["விஜயதசமி", "Vijaya Dasami"],
  deepavali: ["தீபாவளி", "Deepavali"],
  christmas: ["கிறிஸ்துமஸ்", "Christmas"],
} as const;

const lists: Record<HolidayYear, [string, keyof typeof names][]> = {
  "2026": [
    ["01-01", "newYear"],
    ["01-15", "pongal"],
    ["01-16", "valluvar"],
    ["01-17", "farmers"],
    ["01-26", "republic"],
    ["02-01", "poosam"],
    ["03-19", "telugu"],
    ["03-21", "ramzan"],
    ["03-31", "mahaveer"],
    ["04-01", "accounts"],
    ["04-03", "friday"],
    ["04-14", "tamil"],
    ["05-01", "may"],
    ["05-28", "bakrid"],
    ["06-26", "muharram"],
    ["08-15", "independence"],
    ["08-26", "milad"],
    ["09-04", "krishna"],
    ["09-14", "vinayakar"],
    ["10-02", "gandhi"],
    ["10-19", "ayutha"],
    ["10-20", "vijaya"],
    ["11-08", "deepavali"],
    ["12-25", "christmas"],
  ],
  "2027": [
    ["01-01", "newYear"],
    ["01-15", "pongal"],
    ["01-16", "valluvar"],
    ["01-17", "farmers"],
    ["01-22", "poosam"],
    ["01-26", "republic"],
    ["03-10", "ramzan"],
    ["03-26", "friday"],
    ["04-01", "accounts"],
    ["04-07", "telugu"],
    ["04-14", "tamil"],
    ["04-19", "mahaveer"],
    ["05-01", "may"],
    ["05-17", "bakrid"],
    ["06-15", "muharram"],
    ["08-15", "independence"],
    ["08-15", "milad"],
    ["08-25", "krishna"],
    ["09-04", "vinayakar"],
    ["10-02", "gandhi"],
    ["10-08", "ayutha"],
    ["10-09", "vijaya"],
    ["10-28", "deepavali"],
    ["12-25", "christmas"],
  ],
};
export const holidays = holidayYears.flatMap((year) =>
  lists[year].map(([md, id]) => ({
    year,
    id,
    date: year + "-" + md,
    names: names[id],
    banksOnly: id === "accounts",
  })),
);
export function holidaysOn(iso: string) {
  return holidays.filter((h) => h.date === iso);
}
export function nextHolidaysAfter(iso: string) {
  const year = iso.slice(0, 4) as HolidayYear;
  if (!holidayYears.includes(year)) return [];
  const next = holidays.find((h) => h.date > iso);
  return next ? holidays.filter((h) => h.date === next.date) : [];
}
