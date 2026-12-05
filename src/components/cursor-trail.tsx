import { useCallback, useEffect, useRef, useState } from "react";

/** Activation: desktop-class layout, precise hovering pointer, enough exterior space, no reduced motion. */
const MIN_VIEWPORT = 1024;
const MIN_GUTTER = 60;
const MAX_PARTICLES = 48;
const SPAWN_DISTANCE = 9; // px of pointer travel per particle
const LIFE_MIN = 300;
const LIFE_MAX = 600;
const PEAK_ALPHA = 0.42;
const EXCLUDE_PAD = 16;

const MQ_FINE = "(hover: hover) and (pointer: fine)";
const MQ_REDUCED = "(prefers-reduced-motion: reduce)";

type Geometry = { vw: number; vh: number; contentLeft: number; contentRight: number };
type Particle = { active: boolean; x: number; y: number; vx: number; vy: number; age: number; life: number; size: number };

function measure(): Geometry | null {
  const shell = document.querySelector("[data-content-shell]");
  if (!shell) return null;
  const rect = shell.getBoundingClientRect();
  return {
    vw: document.documentElement.clientWidth,
    vh: window.innerHeight,
    contentLeft: rect.left,
    contentRight: rect.right,
  };
}

function isEligible(geometry: Geometry | null): geometry is Geometry {
  if (!geometry) return false;
  if (!window.matchMedia(MQ_FINE).matches || window.matchMedia(MQ_REDUCED).matches) return false;
  return (
    geometry.vw >= MIN_VIEWPORT &&
    geometry.contentLeft >= MIN_GUTTER &&
    geometry.vw - geometry.contentRight >= MIN_GUTTER
  );
}

/**
 * Minimal particle trail confined to the empty gutters either side of the content column.
 * Two canvases (one per gutter) so each buffer stays small and clipping is inherent.
 * All high-frequency state lives outside React; React only decides whether it is mounted.
 */
export function CursorTrail({ disabled = false }: { disabled?: boolean }) {
  const [eligible, setEligible] = useState(false);
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  // Decide eligibility from media queries and the measured content column.
  useEffect(() => {
    const update = () => setEligible(isEligible(measure()));
    update();

    const fine = window.matchMedia(MQ_FINE);
    const reduced = window.matchMedia(MQ_REDUCED);
    fine.addEventListener("change", update);
    reduced.addEventListener("change", update);
    window.addEventListener("resize", update);

    const shell = document.querySelector("[data-content-shell]");
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (shell) observer?.observe(shell);
    observer?.observe(document.documentElement);

    return () => {
      fine.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, []);

  const handleIneligible = useCallback(() => setEligible(false), []);

  if (!eligible) return null;
  return <TrailSurfaces disabledRef={disabledRef} disabled={disabled} onIneligible={handleIneligible} />;
}

function TrailSurfaces({
  disabledRef,
  disabled,
  onIneligible,
}: {
  disabledRef: React.MutableRefObject<boolean>;
  disabled: boolean;
  onIneligible: () => void;
}) {
  const leftRef = useRef<HTMLCanvasElement>(null);
  const rightRef = useRef<HTMLCanvasElement>(null);
  const clearRef = useRef<() => void>(() => {});

  // Clear everything the moment a modal opens.
  useEffect(() => {
    if (disabled) clearRef.current();
  }, [disabled]);

  useEffect(() => {
    const left = leftRef.current;
    const right = rightRef.current;
    if (!left || !right) return;
    const leftCtx = left.getContext("2d");
    const rightCtx = right.getContext("2d");
    if (!leftCtx || !rightCtx) return;

    const pool: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1, size: 1,
    }));

    let geometry = measure();
    let dpr = 1;
    let frame = 0;
    let lastTime = 0;
    let lastSpawn: { x: number; y: number } | null = null;
    let pending: PointerEvent | null = null;
    let pendingFrame = 0;

    const sizeSurface = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, x: number, width: number, height: number) => {
      canvas.style.left = `${x}px`;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const layout = () => {
      geometry = measure();
      if (!isEligible(geometry)) return onIneligible();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeSurface(left, leftCtx, 0, geometry.contentLeft, geometry.vh);
      sizeSurface(right, rightCtx, geometry.contentRight, geometry.vw - geometry.contentRight, geometry.vh);
    };

    const exclusion = () => {
      const el = document.querySelector("[data-trail-exclude]");
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return { l: r.left - EXCLUDE_PAD, t: r.top - EXCLUDE_PAD, r: r.right + EXCLUDE_PAD, b: r.bottom + EXCLUDE_PAD };
    };

    const clearSurfaces = () => {
      if (!geometry) return;
      leftCtx.clearRect(0, 0, geometry.contentLeft, geometry.vh);
      rightCtx.clearRect(0, 0, geometry.vw - geometry.contentRight, geometry.vh);
    };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    };

    const clearAll = () => {
      for (const p of pool) p.active = false;
      stop();
      clearSurfaces();
    };
    clearRef.current = clearAll;

    const draw = (ctx: CanvasRenderingContext2D, originX: number, width: number, minX: number, maxX: number, rgb: string, hole: ReturnType<typeof exclusion>) => {
      if (!geometry) return;
      ctx.clearRect(0, 0, width, geometry.vh);
      ctx.save();
      if (hole) {
        // Punch the side index out of the drawing area so nothing passes over its links.
        ctx.beginPath();
        ctx.rect(0, 0, width, geometry.vh);
        ctx.rect(hole.l - originX, hole.t, hole.r - hole.l, hole.b - hole.t);
        ctx.clip("evenodd");
      }
      for (const p of pool) {
        if (!p.active || p.x < minX || p.x > maxX) continue;
        const t = p.age / p.life;
        ctx.globalAlpha = PEAK_ALPHA * (1 - t) * (1 - t * 0.3);
        ctx.fillStyle = rgb;
        ctx.beginPath();
        ctx.arc(p.x - originX, p.y, p.size * (1 - t * 0.35) / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      frame = 0;
      if (!geometry || document.hidden) return clearAll();
      const dt = Math.min(now - (lastTime || now), 50);
      lastTime = now;

      let alive = 0;
      for (const p of pool) {
        if (!p.active) continue;
        p.age += dt;
        if (p.age >= p.life) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        alive++;
      }

      // Theme-aware without duplicating theme state: neutral dark on light, neutral light on dark.
      const rgb = document.documentElement.classList.contains("light") ? "24, 24, 27" : "245, 245, 244";
      const hole = exclusion();
      draw(leftCtx, 0, geometry.contentLeft, 0, geometry.contentLeft, `rgb(${rgb})`, hole);
      draw(rightCtx, geometry.contentRight, geometry.vw - geometry.contentRight, geometry.contentRight, geometry.vw, `rgb(${rgb})`, hole);

      if (alive > 0) frame = requestAnimationFrame(tick);
      else {
        lastTime = 0; // idle: no loop until the next spawn
      }
    };

    const spawn = (x: number, y: number) => {
      const p = pool.find((q) => !q.active);
      if (!p) return;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.012 + Math.random() * 0.028; // px per ms: gentle drift
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 4;
      p.y = y + (Math.random() - 0.5) * 4;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 0.01;
      p.age = 0;
      p.life = LIFE_MIN + Math.random() * (LIFE_MAX - LIFE_MIN);
      p.size = 1 + Math.random() * Math.random() * 3; // mostly small, up to 4px
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const handleMove = () => {
      pendingFrame = 0;
      const e = pending;
      pending = null;
      if (!e || !geometry || disabledRef.current || document.hidden) return;

      const inGutter = e.clientX < geometry.contentLeft || e.clientX > geometry.contentRight;
      const hole = exclusion();
      const inHole = hole && e.clientX >= hole.l && e.clientX <= hole.r && e.clientY >= hole.t && e.clientY <= hole.b;
      if (!inGutter || inHole) {
        lastSpawn = null; // entering the content stops generation; resume only from a gutter
        return;
      }
      if (lastSpawn && Math.hypot(e.clientX - lastSpawn.x, e.clientY - lastSpawn.y) < SPAWN_DISTANCE) return;
      lastSpawn = { x: e.clientX, y: e.clientY };
      spawn(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pending = e;
      if (!pendingFrame) pendingFrame = requestAnimationFrame(handleMove);
    };
    const onLeave = () => {
      lastSpawn = null;
    };
    const onVisibility = () => {
      if (document.hidden) clearAll();
    };

    layout();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", layout);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(layout) : null;
    const shell = document.querySelector("[data-content-shell]");
    if (shell) observer?.observe(shell);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", layout);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
      if (pendingFrame) cancelAnimationFrame(pendingFrame);
      stop();
      clearRef.current = () => {};
    };
  }, [disabledRef, onIneligible]);

  const style = { visibility: disabled ? ("hidden" as const) : ("visible" as const) };
  const common = "pointer-events-none fixed top-0 z-[1]";
  return (
    <>
      <canvas ref={leftRef} aria-hidden="true" data-cursor-trail="left" className={common} style={style} />
      <canvas ref={rightRef} aria-hidden="true" data-cursor-trail="right" className={common} style={style} />
    </>
  );
}
