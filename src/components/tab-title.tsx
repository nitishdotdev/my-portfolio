import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const AWAY_TITLE = "Bored of me???";

/**
 * Swaps the tab title while the document is hidden and restores the exact
 * previous title (including route-specific titles) on return.
 */
export function TabTitle() {
  const { pathname } = useLocation();
  const savedTitle = useRef<string | null>(null);

  // Registered once; the saved title is held in a ref so the listener never goes stale.
  useEffect(() => {
    const sync = () => {
      if (document.hidden) {
        if (savedTitle.current === null && document.title !== AWAY_TITLE) savedTitle.current = document.title;
        document.title = AWAY_TITLE;
      } else if (savedTitle.current !== null) {
        document.title = savedTitle.current;
        savedTitle.current = null;
      }
    };
    document.addEventListener("visibilitychange", sync);
    if (document.hidden) sync();
    return () => {
      document.removeEventListener("visibilitychange", sync);
      if (savedTitle.current !== null) {
        document.title = savedTitle.current;
        savedTitle.current = null;
      }
    };
  }, []);

  // If a route change writes a new title while hidden, keep it as the one to restore.
  useEffect(() => {
    if (document.hidden && document.title !== AWAY_TITLE) {
      savedTitle.current = document.title;
      document.title = AWAY_TITLE;
    }
  }, [pathname]);

  return null;
}
