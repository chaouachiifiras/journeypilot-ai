import { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.journeypilot.ai",
  appName: "JourneyPilot AI",
  webDir: ".output/public",
  server: {
    // Allow cleartext traffic during local development if needed.
    cleartext: false,
  },
  plugins: {
    // Route remote server-function requests through Android's native network
    // stack so the packaged app is not constrained by WebView CORS rules.
    CapacitorHttp: {
      enabled: true,
    },
    // Re-engagement reminders (2.8): white plane in the status bar, brand green accent.
    LocalNotifications: {
      smallIcon: "ic_stat_journeypilot",
      iconColor: "#0f4a3e",
    },
  },
  android: {
    buildOutputDir: "android/app/build/outputs",
  },
  ios: {
    // Web content runs edge to edge; the CSS pads the notch / home indicator
    // with env(safe-area-inset-*).
    contentInset: "never",
    backgroundColor: "#f6f2ea",
  },
  experimental: {
    ios: {
      spm: {
        // Firebase Analytics without the advertising identifier (IDFA): the app
        // does not track users across apps, so no App Tracking Transparency prompt.
        swiftToolsVersion: "6.1",
        packageTraits: {
          "@capacitor-firebase/analytics": ["AnalyticsWithoutAdIdSupport"],
        },
      },
    },
  },
};

export default config;
