import { english } from "../packages/core/calendar";

const files = import.meta.glob<string>("./art/*.webp", {
  eager: true,
  import: "default",
});
const focus: Record<string, string> = {
  Chithirai: "46% 84%",
  Vaikasi: "44% 74%",
  Aavani: "65% 93%",
  Karthigai: "38% 59%",
};

export function artwork(index: number) {
  const name = english[index % 12];
  if (!focus[name]) return;
  const url = (width: number) => files[`./art/${name}-${width}.webp`];
  return {
    mobile: url(648),
    desktop: url(1080),
    print: url(2160),
    position: focus[name],
  };
}
export function seasonInk(index: number) {
  return ["#90461f", "#943b30", "#336146", "#60446a", "#265b69", "#415575"][
    Math.floor((index % 12) / 2)
  ];
}
