import { indexOfMonth, isSupportedDate, last } from "./calendar";

export const seasons = [
  {
    ta: "இளவேனில்",
    en: "Early summer",
    description: {
      ta: "வெயில் அதிகரிக்கத் தொடங்கும் காலம்.",
      en: "Days grow warmer as summer begins.",
    },
  },
  {
    ta: "முதுவேனில்",
    en: "High summer",
    description: {
      ta: "வெயில் உச்சத்தை அடையும் காலம்.",
      en: "The traditional peak of summer heat.",
    },
  },
  {
    ta: "கார்",
    en: "Rainy season",
    description: {
      ta: "கார்மேகங்கள் சூழ்ந்து மழை பொழியும் காலம்.",
      en: "Dark clouds gather and bring rain.",
    },
  },
  {
    ta: "கூதிர்",
    en: "Cool season",
    description: {
      ta: "மழையுடன் குளிர் கூடும் காலம்.",
      en: "Rain accompanies the cooler days.",
    },
  },
  {
    ta: "முன்பனி",
    en: "Early dew",
    description: {
      ta: "இரவின் முற்பகுதியில் பனி படியும் காலம்.",
      en: "Dew settles early in the night.",
    },
  },
  {
    ta: "பின்பனி",
    en: "Late dew",
    description: {
      ta: "விடியற்காலையில் பனி படியும் காலம்.",
      en: "Dew settles close to dawn.",
    },
  },
] as const;
export type TamilSeason = (typeof seasons)[number];

/** Zero-based Chithirai through Panguni, or a full indexOfMonth result. */
export function seasonForMonth(index: number): TamilSeason {
  if (!Number.isInteger(index) || index < 0 || index > last)
    throw new RangeError("Unsupported Tamil month");
  return seasons[Math.floor((index % 12) / 2)];
}

export function seasonOn(iso: string) {
  if (!isSupportedDate(iso)) throw new RangeError("Unsupported Gregorian date");
  return seasonForMonth(indexOfMonth(iso));
}
