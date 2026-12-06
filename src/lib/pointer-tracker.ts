/**
 * One shared set of high-frequency pointer listeners for every feature that
 * follows the mouse (magnetic icons, gutter trail, custom cursor). Listeners are
 * attached while at least one subscriber exists and removed when the last leaves.
 * Touch pointers are filtered out here.
 */
export type PointerSubscriber = {
  move?: (event: PointerEvent) => void;
  /** Pointer left the viewport, or the window lost focus. */
  leave?: () => void;
};

const subscribers = new Set<PointerSubscriber>();
let attached = false;

const onMove = (event: PointerEvent) => {
  if (event.pointerType === "touch") return;
  for (const s of subscribers) s.move?.(event);
};
const onLeave = () => {
  for (const s of subscribers) s.leave?.();
};

export function subscribePointer(subscriber: PointerSubscriber): () => void {
  subscribers.add(subscriber);
  if (!attached) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    attached = true;
  }
  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size === 0 && attached) {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      attached = false;
    }
  };
}
