/**
 * Register only after Studio has removed preview-origin service workers.
 * The worker caches the app shell and immutable Vite assets only; project
 * files, uploads, API responses and rendered videos always stay network-only.
 */
export async function registerStudioServiceWorker(): Promise<void> {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator) || !window.isSecureContext) return;
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch (error) {
    // PWA support is progressive enhancement; Studio must remain usable without it.
    console.warn("[Studio] App installation support is unavailable:", error);
  }
}
