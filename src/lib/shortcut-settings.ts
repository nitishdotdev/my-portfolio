import { SINGLE_KEY_STORAGE_KEY } from "@/config/shortcuts";

/**
 * Whether single-character shortcuts (T, ?, G…) are active. Users can turn them off
 * (WCAG 2.1.4 Character Key Shortcuts). Stored per browser; defaults to on.
 */
let enabled: boolean | null = null;
const listeners = new Set<() => void>();

function read(): boolean {
  if (enabled === null) {
    try {
      enabled = localStorage.getItem(SINGLE_KEY_STORAGE_KEY) !== "off";
    } catch {
      enabled = true;
    }
  }
  return enabled;
}

export const singleKeyShortcuts = {
  get: read,
  /** For useSyncExternalStore; the server snapshot is always `true`. */
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  set(value: boolean) {
    enabled = value;
    try {
      localStorage.setItem(SINGLE_KEY_STORAGE_KEY, value ? "on" : "off");
    } catch {
      /* Storage may be disabled; the setting then lasts for this page view. */
    }
    listeners.forEach((l) => l());
  },
};
