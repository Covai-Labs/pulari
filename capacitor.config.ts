import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "org.covai.pulari",
  appName: "புலரி · Pulari",
  webDir: "dist",
  backgroundColor: "#f7f6f1",
  android: {
    allowMixedContent: false,
  },
};

export default config;
