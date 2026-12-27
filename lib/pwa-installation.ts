const PWA_APP_ID = "https://www.chesscage.com/";
const PWA_MANIFEST_URL = "https://www.chesscage.com/manifest.webmanifest";

export async function isAppInstalled(): Promise<boolean> {
  const standalone = window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in window.navigator && Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone));

  if (standalone) return true;

  const relatedAppsNavigator = window.navigator as Navigator & {
    getInstalledRelatedApps?: () => Promise<{ platform: string; id?: string; url?: string }[]>;
  };
  if (typeof relatedAppsNavigator.getInstalledRelatedApps !== "function") return false;

  try {
    const relatedApps = await relatedAppsNavigator.getInstalledRelatedApps.call(window.navigator);
    return relatedApps.some((app) => app.platform === "webapp" && (app.id === PWA_APP_ID || app.url === PWA_MANIFEST_URL));
  } catch (error) {
    console.error("Installationsstatus der PWA konnte nicht geprüft werden:", error);
    return false;
  }
}
