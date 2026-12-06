import { useEffect, useRef, useState } from "react";
import { subscribePointer } from "@/lib/pointer-tracker";

const MQ_ELIGIBLE = "(hover: hover) and (pointer: fine)";
const MQ_REDUCED = "(prefers-reduced-motion: reduce)";
const MQ_FORCED = "(forced-colors: active)";

const INTERACTIVE = "a, button, [role='button'], summary, label, [class~='cursor-pointer']";
const RING_FOLLOW = 0.28; // fraction of the gap closed per 16.7ms frame

type Kind = "default" | "link" | "card";

function eligible() {
  return (
    window.matchMedia(MQ_ELIGIBLE).matches &&
    !window.matchMedia(MQ_REDUCED).matches &&
    !window.matchMedia(MQ_FORCED).matches
  );
}

/**
 * Minimal dot + ring cursor. The dot tracks the pointer exactly; the ring trails it
 * slightly and morphs over links, buttons and project cards. The native cursor is
 * hidden only where CSS sets `cursor: none`; text fields, resize and drag handles
 * keep their native cursors and the custom one steps aside there.
 * React only decides whether it is mounted; pointer movement never re-renders.
 */
export function CustomCursor() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const update = () => setActive(eligible());
    update();
    const queries = [MQ_ELIGIBLE, MQ_REDUCED, MQ_FORCED].map((q) => window.matchMedia(q));
    queries.forEach((q) => q.addEventListener("change", update));
    return () => queries.forEach((q) => q.removeEventListener("change", update));
  }, []);

  return active ? <CursorLayers /> : null;
}

function CursorLayers() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    const root = document.documentElement;

    // Native cursor is hidden only while the custom one is mounted.
    root.classList.add("custom-cursor");

    let x = -100, y = -100; // pointer
    let rx = x, ry = y; // ring
    let frame = 0;
    let lastTarget: EventTarget | null = null;
    let kind: Kind = "default";
    let shown = false;
    let pressed = false;

    const setShown = (value: boolean) => {
      if (shown === value) return;
      shown = value;
      dot.dataset.visible = ring.dataset.visible = String(value);
    };
    const setKind = (next: Kind) => {
      kind = next;
      dot.dataset.kind = ring.dataset.kind = next;
    };

    const classify = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return { visible: false, kind: "default" as Kind };
      // Native cursor shows wherever CSS did not set `none` (inputs, resize, grab…): step aside there.
      const visible = getComputedStyle(target).cursor === "none";
      const next: Kind = target.closest(INTERACTIVE) ? "link" : target.closest("[data-cursor='card']") ? "card" : "default";
      return { visible, kind: next };
    };

    const tick = () => {
      frame = 0;
      rx += (x - rx) * RING_FOLLOW;
      ry += (y - ry) * RING_FOLLOW;
      const settled = Math.abs(x - rx) < 0.1 && Math.abs(y - ry) < 0.1;
      if (settled) {
        rx = x;
        ry = y;
      }
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (!settled) frame = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`; // exact, never smoothed

      if (!shown) {
        // First move or re-entry: snap the ring so it doesn't swoop in from the edge.
        rx = x;
        ry = y;
        ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (e.target !== lastTarget) {
        lastTarget = e.target;
        const c = classify(e.target);
        setShown(c.visible);
        if (c.kind !== kind) setKind(c.kind);
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => {
      lastTarget = null;
      setShown(false);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pressed = true;
      dot.dataset.pressed = ring.dataset.pressed = "true";
    };
    const up = () => {
      if (!pressed) return;
      pressed = false;
      dot.dataset.pressed = ring.dataset.pressed = "false";
    };
    // Layout can change under a stationary pointer (route change, palette open/close).
    const refresh = () => {
      lastTarget = null;
    };

    setKind("default");
    const unsubscribe = subscribePointer({ move, leave });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", up, { passive: true });
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("popstate", refresh);

    return () => {
      unsubscribe();
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("popstate", refresh);
      if (frame) cancelAnimationFrame(frame);
      root.classList.remove("custom-cursor"); // restore the native cursor
    };
  }, []);

  return (
    <>
      <div ref={ringRef} aria-hidden="true" data-cursor-ring className="cursor-layer cursor-layer-ring" style={{ viewTransitionName: "custom-cursor-ring" } as React.CSSProperties}>
        <div className="cursor-ring" />
      </div>
      <div ref={dotRef} aria-hidden="true" data-cursor-dot className="cursor-layer cursor-layer-dot" style={{ viewTransitionName: "custom-cursor-dot" } as React.CSSProperties}>
        <div className="cursor-dot" />
      </div>
    </>
  );
}
