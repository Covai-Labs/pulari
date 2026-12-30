export const feeds = {
  all: ["அனைத்தும் (ஒரே இணைப்பு)", "All events (one URL)"],
  dates: ["தினசரி தமிழ் தேதிகள்", "Daily Tamil dates"],
  months: ["தமிழ் மாதப் பிறப்புகள்", "Tamil month starts"],
  moon: ["முழுநிலா மற்றும் புதுநிலா", "Full and new moons"],
  eclipses: ["கிரகணங்கள் (உலக உச்சம்)", "Eclipses (global peaks)"],
  seasons: ["சம இரவு நாட்களும் கதிர்த்திருப்பங்களும்", "Equinoxes and solstices"],
  holidays: ["தமிழ்நாடு அரசு விடுமுறைகள்", "Tamil Nadu government holidays"],
} as const;
export type Feed = keyof typeof feeds;
export const feedIds = Object.keys(feeds) as Feed[];
