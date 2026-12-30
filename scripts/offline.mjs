import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const licenses = [
  "react",
  "react-dom",
  "scheduler",
  "@capacitor/core",
  "lucide-react",
  "@js-temporal/polyfill",
  "jsbi",
  "@fontsource-variable/noto-sans-tamil",
  "@fontsource-variable/noto-serif-tamil",
].map(
  (name) =>
    name + "\n" + readFileSync("node_modules/" + name + "/LICENSE", "utf8"),
);
licenses.push(
  readFileSync("node_modules/astronomy-engine/astronomy.js", "utf8").split(
    "*/",
  )[0],
);
writeFileSync(
  "dist/licenses.txt",
  [
    readFileSync("NOTICE.md", "utf8"),
    readFileSync("LICENSE", "utf8"),
    ...licenses,
  ].join("\n\n"),
);
const files = [
  "index.html",
  "cities.json",
  "licenses.txt",
  "manifest.webmanifest",
  "sun.svg",
  "icon-192.png",
  "icon-512.png",
  "methods/index.html",
  "datasets/index.html",
  "privacy/index.html",
  "terms/index.html",
  ...readdirSync("dist/assets").map((f) => "assets/" + f),
];
const hash = createHash("sha256");
for (const file of files) hash.update(readFileSync("dist/" + file));
const worker = readFileSync("scripts/worker.js", "utf8");
writeFileSync(
  "dist/sw.js",
  "const files=" +
    JSON.stringify(files) +
    ';\nconst version="' +
    hash.update(worker).digest("hex") +
    '";\n' +
    worker,
);
