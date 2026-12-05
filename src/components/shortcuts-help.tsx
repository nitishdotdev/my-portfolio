import { useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SHORTCUTS, displayKey, type ShortcutGroup } from "@/config/shortcuts";
import { singleKeyShortcuts } from "@/lib/shortcut-settings";

const GROUPS: ShortcutGroup[] = ["General", "Navigation", "Actions"];

export function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-block min-w-[1.25rem] rounded-md border border-neutral-700 bg-neutral-800 px-1.5 py-0.5 text-center font-mono text-[10px] text-neutral-400">
      {children}
    </kbd>
  );
}

export function ShortcutsHelp({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const singleKeyOn = useSyncExternalStore(singleKeyShortcuts.subscribe, singleKeyShortcuts.get, () => true);

  // Focus: move in on open, restore to the opener on close.
  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      panelRef.current?.focus();
    } else if (restoreRef.current) {
      restoreRef.current.focus();
      restoreRef.current = null;
    }
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>("button, [href], input, [tabindex]:not([tabindex='-1'])");
    if (!focusable || focusable.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/80 backdrop-blur-md"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
            tabIndex={-1}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 flex max-h-[70vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/95 shadow-2xl outline-none backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-3.5">
              <h2 id="shortcuts-title" className="text-sm font-semibold text-neutral-100">
                Keyboard shortcuts
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-neutral-700 bg-neutral-800 px-1.5 py-0.5 font-mono text-[10px] text-neutral-400 hover:text-neutral-200"
              >
                ESC
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3">
              {GROUPS.map((group) => {
                const rows = SHORTCUTS.filter((s) => s.group === group);
                if (rows.length === 0) return null;
                return (
                  <section key={group} className="py-2 first:pt-0">
                    <h3 className="py-1.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                      {group}
                    </h3>
                    <ul className="flex flex-col">
                      {rows.map((s) => (
                        <li key={s.id} className="flex items-center justify-between gap-4 py-1.5 text-xs text-neutral-300">
                          <span>{s.label}</span>
                          <span className="flex shrink-0 items-center gap-1">
                            {s.keys.map((k, i) => (
                              <span key={i} className="flex items-center gap-1">
                                {i > 0 && s.singleKey && s.keys.length > 1 && (
                                  <span className="text-[9px] text-neutral-500">then</span>
                                )}
                                <Kbd>{displayKey(k)}</Kbd>
                              </span>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-neutral-800 bg-neutral-950/60 px-4 py-3 text-[11px] text-neutral-300">
              <span>
                Single-key shortcuts
                <span className="block text-[10px] text-neutral-500">
                  Turn off T, ?, and G sequences. Ctrl/⌘ K stays available.
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={singleKeyOn}
                onChange={(e) => singleKeyShortcuts.set(e.target.checked)}
                className="size-4 shrink-0 accent-neutral-300"
              />
            </label>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
