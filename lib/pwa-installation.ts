const INSTALLED_STORAGE_KEY = "schach-plattform-installed-v1";
const PWA_APP_ID = "https://www.chesscage.com/";
const PWA_MANIFEST_URL = "https://www.chesscage.com/manifest.webmanifest";

export async function isAppInstalled(): Promise<boolean> {
  const standalone = window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in window.navigator && Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone));

  try {
    if (standalone || window.localStorage.getItem(INSTALLED_STORAGE_KEY) === "true") return true;
  } catch {
    if (standalone) return true;
  }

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

export function markAppInstalled(): void {
  try {
    window.localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
  } catch {
    // Standalone display-mode detection remains available if storage is disabled.
  }
  window.dispatchEvent(new Event("pwa-installed"));
}
