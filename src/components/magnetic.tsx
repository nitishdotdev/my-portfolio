import { useEffect, useRef, type ReactNode } from "react";

const REACH = 20; // px beyond the icon bounds where the pull begins
const MAX_SHIFT = 8; // px
const MAX_SCALE = 0.05;
const FOLLOW = "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)";
const RETURN = "transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1)"; // gentle spring

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Pulls its child slightly toward a mouse pointer. The outer wrapper never moves
 * (stable hit area and layout); only the inner element is transformed.
 * Mouse and pen only; disabled for touch and reduced motion.
 */
export function Magnetic({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const fine = window.matchMedia(FINE_POINTER);
    const reduced = window.matchMedia(REDUCED_MOTION);
    let frame = 0;
    let engaged = false;
    let last: PointerEvent | null = null;

    const enabled = () => fine.matches && !reduced.matches;

    const release = () => {
      if (!engaged) return;
      engaged = false;
      inner.style.transition = RETURN;
      inner.style.transform = "";
    };

    const update = () => {
      frame = 0;
      const event = last;
      if (!event || !enabled()) return release();

      const rect = outer.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;

      const reachX = rect.width / 2 + REACH;
      const reachY = rect.height / 2 + REACH;
      if (Math.abs(dx) > reachX || Math.abs(dy) > reachY) return release();

      // Proportional to pointer offset; the closer the pointer, the stronger the scale.
      const shiftX = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, (dx / reachX) * MAX_SHIFT));
      const shiftY = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, (dy / reachY) * MAX_SHIFT));
      const closeness = 1 - Math.min(1, Math.hypot(dx / reachX, dy / reachY));

      engaged = true;
      inner.style.transition = FOLLOW;
      inner.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(${(1 + MAX_SCALE * closeness).toFixed(3)})`;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      last = event;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeaveWindow = () => {
      last = null;
      release();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    window.addEventListener("blur", onLeaveWindow);
    const onPrefChange = () => {
      if (!enabled()) release();
    };
    fine.addEventListener("change", onPrefChange);
    reduced.addEventListener("change", onPrefChange);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      window.removeEventListener("blur", onLeaveWindow);
      fine.removeEventListener("change", onPrefChange);
      reduced.removeEventListener("change", onPrefChange);
      inner.style.transform = "";
      inner.style.transition = "";
    };
  }, []);

  return (
    <span ref={outerRef} className="grid">
      <span ref={innerRef} className="grid will-change-transform">
        {children}
      </span>
    </span>
  );
}
