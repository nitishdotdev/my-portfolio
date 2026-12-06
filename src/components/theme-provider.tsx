import React, { createContext, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { runViewTransition, THEME_REVEAL } from "@/lib/view-transition";

type Theme = "dark" | "light";

interface ThemeContextType {
  theme: Theme;
  /** Toggles the theme with a circular reveal from `origin` (defaults to the visible theme toggle). */
  toggleTheme: (origin?: unknown) => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function applyThemeToDom(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
  try { localStorage.setItem("theme", theme); } catch { /* Storage may be disabled. */ }
}

/** Centre of the theme toggle that is actually visible (desktop and mobile navs each render one). */
function getRevealOrigin(origin: unknown): { x: number; y: number } {
  const candidates = origin instanceof Element ? [origin] : [];
  candidates.push(...document.querySelectorAll("[data-theme-toggle]"));
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  }
  return { x: window.innerWidth - 24, y: 24 };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("light")
      ? "light"
      : "dark",
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
    try { localStorage.setItem("theme", theme); } catch { /* Storage may be disabled. */ }
  }, [theme]);

  const toggleTheme = (origin?: unknown) => {
    // Read the DOM, not React state, so rapid repeated toggles stay consistent.
    const next: Theme = document.documentElement.classList.contains("light") ? "dark" : "light";
    const { x, y } = getRevealOrigin(origin);
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    runViewTransition(
      "theme",
      () => {
        // Commit synchronously so the "new" snapshot already shows the new theme.
        applyThemeToDom(next);
        flushSync(() => setThemeState(next));
      },
      {
        onReady: () => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { ...THEME_REVEAL, pseudoElement: "::view-transition-new(root)" },
          );
        },
      },
    );
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
