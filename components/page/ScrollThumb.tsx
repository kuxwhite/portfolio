"use client";

import { useEffect, useRef, useState } from "react";

const MIN_THUMB = 40;
const IDLE_MS = 900;
const TRACK_INSET = 8;

function measureTrack() {
  const viewport = window.innerHeight;
  const height = document.documentElement.scrollHeight;
  const track = Math.max(1, viewport - TRACK_INSET);
  const thumb = Math.min(track, Math.max(MIN_THUMB, (viewport / height) * track));
  return { thumb, travel: track - thumb, range: Math.max(0, height - viewport) };
}

/**
 * Overlay scrollbar: a slim grey thumb with no track, shown while the page scrolls
 * (or when hovered) and hidden when there is nothing to scroll. Draggable.
 */
export function ScrollThumb() {
  const thumbRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const hover = useRef(false);
  const drag = useRef<{ startY: number; startScroll: number } | null>(null);
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const thumb = thumbRef.current!;
    let raf = 0;

    const layout = () => {
      const { thumb: height, travel, range } = measureTrack();
      const canScroll = range > 1;
      setScrollable(canScroll);
      if (!canScroll) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / range));
      const y = progress * travel;
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    const wake = () => {
      setVisible(true);
      clearTimeout(idle.current);
      idle.current = setTimeout(() => {
        if (!hover.current && !drag.current) setVisible(false);
      }, IDLE_MS);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layout);
      wake();
    };

    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(idle.current);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startScroll: window.scrollY };
    setVisible(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const { travel, range } = measureTrack();
    if (travel <= 0) return;
    const ratio = range / travel;
    window.scrollTo({ top: drag.current.startScroll + (e.clientY - drag.current.startY) * ratio, behavior: "instant" });
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    drag.current = null;
    clearTimeout(idle.current);
    idle.current = setTimeout(() => !hover.current && setVisible(false), IDLE_MS);
  };

  return (
    <div
      aria-hidden
      data-scroll-thumb
      className={`group fixed inset-y-1 right-0 z-[60] w-4 [@media(pointer:coarse)]:pointer-events-none ${scrollable ? "" : "hidden"}`}
      onPointerEnter={() => {
        hover.current = true;
        setVisible(true);
      }}
      onPointerLeave={() => {
        hover.current = false;
        clearTimeout(idle.current);
        if (!drag.current) idle.current = setTimeout(() => setVisible(false), IDLE_MS);
      }}
    >
      <div
        ref={thumbRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={
          "absolute right-1 top-0 w-1 origin-right cursor-default touch-none rounded-full bg-[#939393] " +
          "transition-[opacity,scale] duration-300 ease-out group-hover:scale-x-150 motion-reduce:transition-none " +
          (visible ? "opacity-100" : "opacity-0")
        }
      />
    </div>
  );
}
