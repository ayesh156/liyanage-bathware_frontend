const RELOAD_GUARD_PREFIX = 'app_reloaded_for_version:';
const CHECK_THROTTLE_MS = 60_000;

let lastCheckAt = 0;
let checkInFlight: Promise<void> | null = null;
let listenersRegistered = false;

async function clearStaleCachesAndActivateSW(): Promise<void> {
  if ('caches' in window) {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
    } catch {
      // Ignore cache deletion errors
    }
  }

  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.update();
        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      }
    } catch {
      // Ignore SW update errors
    }
  }
}

function reloadOnceForVersion(targetVersion: string): void {
  const guardKey = `${RELOAD_GUARD_PREFIX}${targetVersion}`;
  try {
    if (sessionStorage.getItem(guardKey) === '1') {
      return;
    }
    sessionStorage.setItem(guardKey, '1');
  } catch {
    // Ignore sessionStorage errors in restricted contexts
  }
  window.location.reload();
}

/**
 * Checks `/version.json` against the compiled `__APP_VERSION__` and reloads
 * cleanly when a newer deployment is detected.
 */
export async function checkAppVersion(force = false): Promise<void> {
  if (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true') return;

  const now = Date.now();
  if (!force && now - lastCheckAt < CHECK_THROTTLE_MS) {
    return;
  }
  if (checkInFlight) {
    return checkInFlight;
  }

  lastCheckAt = now;
  checkInFlight = (async () => {
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (!res.ok) return;

      const data = (await res.json()) as { version?: string };
      const serverVersion = typeof data?.version === 'string' ? data.version.trim() : '';
      const currentVersion = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__.trim() : '';

      if (serverVersion && currentVersion && serverVersion !== currentVersion) {
        await clearStaleCachesAndActivateSW();
        reloadOnceForVersion(serverVersion);
      }
    } catch {
      // Offline or transient network error — skip silently
    } finally {
      checkInFlight = null;
    }
  })();

  return checkInFlight;
}

/**
 * Registers visibility-change and Service Worker `controllerchange` listeners
 * so installed PWAs and open tabs pick up new deployments automatically.
 */
export function initAppVersionSync(): void {
  if (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true' || listenersRegistered) return;
  listenersRegistered = true;

  void checkAppVersion(true);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void checkAppVersion(false);
    }
  });

  if ('serviceWorker' in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }
}
