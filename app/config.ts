import Constants from "expo-constants";
import { AppConfig } from "@/types/config";

function getExtra(): AppConfig {
  const extra = Constants.expoConfig?.extra as AppConfig | undefined;

  if (!extra?.serverUrl) {
    throw new Error("Missing serverUrl in app.config.ts");
  }

  console.log('in config helper has extra val', extra);

  return extra;
}

export const AppConfigValues = getExtra();