import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { site } from "@/config/site";
import { SEQUENCE_TIMEOUT_MS } from "@/config/shortcuts";
import { singleKeyShortcuts } from "@/lib/shortcut-settings";
import { navigateWithTransition } from "@/lib/route-navigation";
import { useTheme } from "@/components/theme-provider";
import { isEasterEggInProgress } from "@/components/konami";

const EDITABLE_ROLES = new Set(["textbox", "searchbox", "combobox"]);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return true;
  if (target.isContentEditable || target.closest("[contenteditable='true'], [contenteditable='']")) return true;
  const role = target.getAttribute("role");
  return role !== null && EDITABLE_ROLES.has(role);
}

function openExternal(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * The one place global keyboard shortcuts are registered:
 *   Mod+K                 toggle the command palette (works while typing, as before)
 *   ?  /  T               shortcuts help / theme toggle
 *   G then H P C R G L E  navigation and links
 * Palette-internal keys (arrows, Enter, Escape) stay with the palette.
 */
export function GlobalShortcuts({
  paletteOpen,
  helpOpen,
  onTogglePalette,
  onOpenHelp,
}: {
  paletteOpen: boolean;
  helpOpen: boolean;
  onTogglePalette: () => void;
  onOpenHelp: () => void;
}) {
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const [toast, setToast] = useState<string | null>(null);

  // Latest props/handlers, read by the single long-lived listener below.
  const latest = useRef({ paletteOpen, helpOpen, onTogglePalette, onOpenHelp, navigate, toggleTheme });
  latest.current = { paletteOpen, helpOpen, onTogglePalette, onOpenHelp, navigate, toggleTheme };

  const toastTimer = useRef<number>();
  const showToast = (message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 2000);
  };
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  useEffect(() => {
    let awaitingSecondKey = false;
    let sequenceTimer: number | undefined;

    const resetSequence = () => {
      awaitingSecondKey = false;
      window.clearTimeout(sequenceTimer);
    };

    const go = (to: string) => navigateWithTransition(latest.current.navigate, to);

    // Only targets that exist in site config are bound, matching the palette.
    const sequence: Record<string, () => void> = {
      h: () => go("/"),
      p: () => go("/projects"),
      c: () => go("/contact"),
      ...(site.socials.resume ? { r: () => openExternal(site.socials.resume) } : {}),
      ...(site.socials.github ? { g: () => openExternal(site.socials.github) } : {}),
      ...(site.socials.linkedin ? { l: () => openExternal(site.socials.linkedin) } : {}),
      ...(site.email
        ? {
            e: () => {
              navigator.clipboard
                .writeText(site.email)
                .then(() => showToastRef.current("Email address copied"))
                .catch(() => showToastRef.current("Couldn't copy the email address"));
            },
          }
        : {}),
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return; // IME composition

      // Command palette toggle: modifier shortcut, allowed anywhere.
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat) latest.current.onTogglePalette();
        return;
      }

      // Everything below is a single-character shortcut.
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (!singleKeyShortcuts.get()) return;
      if (isEditableTarget(e.target)) return;
      if (latest.current.paletteOpen || latest.current.helpOpen) return resetSequence();
      if (isEasterEggInProgress()) return resetSequence(); // don't hijack "nitish" / "singh"

      const key = e.key === "?" ? "?" : e.shiftKey ? "" : e.key.toLowerCase();

      if (awaitingSecondKey) {
        resetSequence(); // clears after execution, timeout, or any invalid key
        const action = sequence[key];
        if (action) {
          e.preventDefault();
          action();
        }
        return;
      }

      if (key === "g") {
        awaitingSecondKey = true;
        sequenceTimer = window.setTimeout(resetSequence, SEQUENCE_TIMEOUT_MS);
      } else if (key === "t") {
        e.preventDefault();
        latest.current.toggleTheme();
      } else if (key === "?") {
        e.preventDefault();
        latest.current.onOpenHelp();
      }
    };

    // A sequence must not survive the tab losing focus.
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", resetSequence);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", resetSequence);
      resetSequence();
      window.clearTimeout(toastTimer.current);
    };
  }, []);

  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 left-1/2 z-[101] -translate-x-1/2 rounded-full border border-neutral-700 bg-neutral-900/90 px-4 py-2 text-xs font-medium text-neutral-100 shadow-xl backdrop-blur-xl"
    >
      {toast}
    </div>
  );
}
