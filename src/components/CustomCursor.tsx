import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, summary, [role="button"], input, select, textarea, label';
const RIVER_ZONE_SELECTOR =
  ".hero, #water-hero, .hero__water-stage, .economics-banner";
const EXCLUDE_ZONE_SELECTOR = ".site-header, .contact-dialog";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!isFinePointer || prefersReducedMotion) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    // Target pointer coordinates & lerped positions
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let dotX = targetX;
    let dotY = targetY;
    let ringX = targetX;
    let ringY = targetY;

    let hasPointer = false;
    let inRiverZone = false;
    let isInteractive = false;
    let isPressed = false;
    let rafId = 0;
    let isAnimating = false;
    let lastTime = performance.now();

    const applyClasses = () => {
      const visible = hasPointer && inRiverZone;
      const stateClass = [
        visible ? "is-visible" : "",
        isInteractive ? "is-interactive" : "",
        isPressed ? "is-pressed" : "",
      ]
        .filter(Boolean)
        .join(" ");

      dot.className = `custom-cursor__dot ${stateClass}`;
      ring.className = `custom-cursor__ring ${stateClass}`;
    };

    const checkZoneForElement = (el: Element | null) => {
      if (!el) return false;
      if (el.closest(EXCLUDE_ZONE_SELECTOR)) return false;
      return Boolean(el.closest(RIVER_ZONE_SELECTOR));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Frame-rate independent exponential lerp:
      // Inner dot snaps with ultra-responsive precision; outer ring glides smoothly
      const dotAlpha = 1 - Math.exp(-38 * dt);
      const ringAlpha = 1 - Math.exp(-13.5 * dt);

      dotX += (targetX - dotX) * dotAlpha;
      dotY += (targetY - dotY) * dotAlpha;

      ringX += (targetX - ringX) * ringAlpha;
      ringY += (targetY - ringY) * ringAlpha;

      dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;

      const distSq =
        (targetX - ringX) * (targetX - ringX) +
        (targetY - ringY) * (targetY - ringY);

      if (distSq > 0.04 && hasPointer && inRiverZone) {
        rafId = requestAnimationFrame(tick);
      } else {
        ringX = targetX;
        ringY = targetY;
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
        isAnimating = false;
      }
    };

    const ensureLoop = () => {
      if (!isAnimating && hasPointer && inRiverZone) {
        isAnimating = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const targetEl = e.target as Element | null;
      const nextRiverZone = checkZoneForElement(targetEl);
      const nextInteractive = Boolean(
        targetEl && targetEl.closest(INTERACTIVE_SELECTOR),
      );

      // Snap coordinates immediately when first entering a river/hero zone
      if (!hasPointer || (nextRiverZone && !inRiverZone)) {
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
        dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%)`;
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      if (
        !hasPointer ||
        nextRiverZone !== inRiverZone ||
        nextInteractive !== isInteractive
      ) {
        hasPointer = true;
        inRiverZone = nextRiverZone;
        isInteractive = nextInteractive;
        applyClasses();
      }

      ensureLoop();
    };

    const onScroll = () => {
      if (!hasPointer) return;
      const elUnderPointer = document.elementFromPoint(targetX, targetY);
      const nextRiverZone = checkZoneForElement(elUnderPointer);
      const nextInteractive = Boolean(
        elUnderPointer && elUnderPointer.closest(INTERACTIVE_SELECTOR),
      );

      if (nextRiverZone && !inRiverZone) {
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
      }

      if (
        nextRiverZone !== inRiverZone ||
        nextInteractive !== isInteractive
      ) {
        inRiverZone = nextRiverZone;
        isInteractive = nextInteractive;
        applyClasses();
        ensureLoop();
      }
    };

    const onPointerDown = () => {
      isPressed = true;
      applyClasses();
    };

    const onPointerUp = () => {
      isPressed = false;
      applyClasses();
    };

    const onMouseLeaveWindow = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        hasPointer = false;
        applyClasses();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("mouseout", onMouseLeaveWindow, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("mouseout", onMouseLeaveWindow);
    };
  }, []);

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="custom-cursor__ring" />
      <div ref={dotRef} className="custom-cursor__dot" />
    </div>
  );
}
