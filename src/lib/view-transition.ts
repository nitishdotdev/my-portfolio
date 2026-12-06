/**
 * Single coordinator for native View Transitions.
 *
 * The theme reveal and route slide transitions share one document-level
 * transition slot, so only one can ever be running. Each kind is styled
 * independently through `html[data-vt="theme" | "route"]` (see index.css).
 */

export type TransitionKind = "theme" | "route";

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition: () => void;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionLike;
};

let active: { kind: TransitionKind; transition: ViewTransitionLike } | null = null;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function supportsViewTransitions(): boolean {
  return typeof document !== "undefined" && typeof (document as ViewTransitionDocument).startViewTransition === "function";
}

export const THEME_REVEAL = {
  duration: 500,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;

type RunOptions = {
  /** Called once the new snapshot is ready and the pseudo-elements exist. */
  onReady?: () => void;
};

/**
 * Runs `update` (a synchronous DOM/state commit) inside a view transition when
 * supported and motion is allowed; otherwise runs it immediately.
 */
export function runViewTransition(kind: TransitionKind, update: () => void, options: RunOptions = {}): void {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }

  // Never overlap: finish any running transition (its DOM update already ran).
  active?.transition.skipTransition();

  const root = document.documentElement;
  root.dataset.vt = kind;

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition(update);
  } catch {
    delete root.dataset.vt;
    update();
    return;
  }

  const entry = { kind, transition };
  active = entry;

  transition.ready.then(() => options.onReady?.()).catch(() => {
    /* Skipped or interrupted: the update has still been applied. */
  });
  const cleanup = () => {
    window.clearTimeout(safetyTimer);
    if (active === entry) {
      active = null;
      delete root.dataset.vt;
    }
  };
  // Safety net: a stuck transition must never leave the page with transitions disabled.
  const safetyTimer = window.setTimeout(cleanup, 3000);

  transition.finished
    .catch(() => {
      /* Ignore: cleanup below must still run. */
    })
    .finally(cleanup);
}
