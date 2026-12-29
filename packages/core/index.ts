import { toTamilDate, chennai, type City } from "./calendar";
import { sky } from "./sky";
export * from "./calendar";
export * from "./sky";

export function getDayDetails(iso: string, city: City = chennai) {
  return { date: iso, tamilDate: toTamilDate(iso), sky: sky(iso, city) };
}
export * from "./holidays";
export * from "./seasons";
