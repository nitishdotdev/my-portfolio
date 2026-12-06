import { flushSync } from "react-dom";
import type { NavigateFunction } from "react-router-dom";
import { normalizePath } from "@/config/seo";
import { runViewTransition } from "@/lib/view-transition";

/** Visual order of the internal pages; decides which way the slide goes. */
const PAGE_ORDER = ["/", "/projects", "/experience", "/contact", "/writing"];

/**
 * Navigates through the existing router. When the target is a different internal
 * page, the swap runs inside a route view transition; same-page navigation
 * (hash/anchor, search-only) is left exactly as it was.
 */
export function navigateWithTransition(navigate: NavigateFunction, to: string): void {
  const target = new URL(to, window.location.href);
  const from = normalizePath(window.location.pathname);
  const next = normalizePath(target.pathname);

  if (target.origin !== window.location.origin || from === next) {
    navigate(to);
    return;
  }

  const fromIndex = PAGE_ORDER.indexOf(from);
  const nextIndex = PAGE_ORDER.indexOf(next);
  const direction = nextIndex >= fromIndex ? 1 : -1;
  document.documentElement.style.setProperty("--vt-dir", String(direction));

  runViewTransition("route", () => {
    flushSync(() => navigate(to));
  });
}
