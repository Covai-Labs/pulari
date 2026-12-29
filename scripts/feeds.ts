import { mkdirSync, writeFileSync } from "node:fs";
import { generateFeeds } from "../packages/ical";
mkdirSync("dist/feeds", { recursive: true });
for (const [id, data] of generateFeeds(new Date()))
  writeFileSync("dist/feeds/" + id + ".ics", data);
