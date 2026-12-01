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
  const [scrollable, setScrollable] = useState(false);
  const metrics = useRef<ReturnType<typeof measureTrack> | null>(null);
  const hover = useRef(false);
  const drag = useRef<{ startY: number; startScroll: number } | null>(null);
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const thumb = thumbRef.current!;
    let raf = 0;

    const position = () => {
      const { travel, range } = metrics.current!;
      if (range <= 1) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / range));
      thumb.style.transform = `translate3d(0, ${progress * travel}px, 0)`;
    };

    const layout = () => {
      const track = measureTrack();
      metrics.current = track;
      setScrollable(track.range > 1);
      thumb.style.height = `${track.thumb}px`;
      position();
    };

    const wake = () => {
      thumb.toggleAttribute("data-visible", true);
      clearTimeout(idle.current);
      idle.current = setTimeout(() => {
        if (!hover.current && !drag.current) thumb.removeAttribute("data-visible");
      }, IDLE_MS);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        position();
        wake();
      });
    };

    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", layout);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", layout);
      cancelAnimationFrame(raf);
      clearTimeout(idle.current);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startScroll: window.scrollY };
    e.currentTarget.setAttribute("data-visible", "");
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !metrics.current) return;
    const { travel, range } = metrics.current;
    if (travel <= 0) return;
    const ratio = range / travel;
    window.scrollTo({ top: drag.current.startScroll + (e.clientY - drag.current.startY) * ratio, behavior: "instant" });
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    drag.current = null;
    clearTimeout(idle.current);
    idle.current = setTimeout(() => {
      if (!hover.current) thumbRef.current?.removeAttribute("data-visible");
    }, IDLE_MS);
  };

  return (
    <div
      aria-hidden
      data-scroll-thumb
      className={`group fixed inset-y-1 right-0 z-[60] w-4 [@media(pointer:coarse)]:pointer-events-none ${scrollable ? "" : "hidden"}`}
      onPointerEnter={() => {
        hover.current = true;
        thumbRef.current?.setAttribute("data-visible", "");
      }}
      onPointerLeave={() => {
        hover.current = false;
        clearTimeout(idle.current);
        if (!drag.current) idle.current = setTimeout(() => thumbRef.current?.removeAttribute("data-visible"), IDLE_MS);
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
          "opacity-0 data-[visible]:opacity-100 transition-[opacity,scale] duration-300 ease-out group-hover:scale-x-150 motion-reduce:transition-none"
        }
      />
    </div>
  );
}
