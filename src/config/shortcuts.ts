import { site } from "@/config/site";

export type ShortcutGroup = "General" | "Navigation" | "Actions";

export interface ShortcutDef {
  /** Matches the command palette item id when one exists. */
  id: string;
  group: ShortcutGroup;
  label: string;
  /** Keys to display, in order. Sequences are pressed one after another. */
  keys: string[];
  /** Single-character shortcuts can be turned off (WCAG 2.1.4). Modifier shortcuts cannot be. */
  singleKey: boolean;
}

/** Time allowed between the first and second key of a sequence. */
export const SEQUENCE_TIMEOUT_MS = 750;

export const SINGLE_KEY_STORAGE_KEY = "shortcuts-single-key";

/** Only shortcuts whose target exists in site config are offered, matching the palette. */
export const SHORTCUTS: ShortcutDef[] = [
  { id: "palette", group: "General", label: "Open or close command palette", keys: ["Mod", "K"], singleKey: false },
  { id: "palette-close", group: "General", label: "Close palette or dialog", keys: ["Esc"], singleKey: false },
  { id: "action-shortcuts", group: "General", label: "Keyboard shortcuts help", keys: ["?"], singleKey: true },
  { id: "action-theme", group: "Actions", label: "Toggle light/dark theme", keys: ["T"], singleKey: true },
  { id: "nav-home", group: "Navigation", label: "Go to Home", keys: ["G", "H"], singleKey: true },
  { id: "nav-projects", group: "Navigation", label: "Go to Projects", keys: ["G", "P"], singleKey: true },
  { id: "nav-contact", group: "Navigation", label: "Go to Contact", keys: ["G", "C"], singleKey: true },
  ...(site.socials.resume
    ? [{ id: "action-resume", group: "Actions" as const, label: "Open Resume", keys: ["G", "R"], singleKey: true }]
    : []),
  ...(site.socials.github
    ? [{ id: "action-github", group: "Actions" as const, label: "Open GitHub profile", keys: ["G", "G"], singleKey: true }]
    : []),
  ...(site.socials.linkedin
    ? [{ id: "action-linkedin", group: "Actions" as const, label: "Open LinkedIn profile", keys: ["G", "L"], singleKey: true }]
    : []),
  ...(site.email
    ? [{ id: "action-copy-email", group: "Actions" as const, label: "Copy email address", keys: ["G", "E"], singleKey: true }]
    : []),
];

export const SHORTCUT_KEYS_BY_ID: Record<string, string[]> = Object.fromEntries(
  SHORTCUTS.map((s) => [s.id, s.keys]),
);

/** "⌘" on Apple platforms, "Ctrl" elsewhere. Only called on the client, after interaction. */
export function modKeyLabel(): string {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? navigator.platform ?? "";
  return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘" : "Ctrl";
}

export function displayKey(key: string): string {
  return key === "Mod" ? modKeyLabel() : key;
}
