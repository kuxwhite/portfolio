"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

export function CasePreviewLink({ label, href, children, className = "" }: {
  label: string;
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let frame = 0;
    const syncAfterScroll = () => {
      if (!lastPointer.current || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const point = lastPointer.current;
        const anchor = link.current;
        if (point && anchor) {
          anchor.toggleAttribute("data-cursor-ready", anchor.contains(document.elementFromPoint(point.x, point.y)));
        }
      });
    };
    window.addEventListener("scroll", syncAfterScroll, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncAfterScroll, true);
    };
  }, []);

  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !cursor.current) return;
    lastPointer.current = { x: event.clientX, y: event.clientY };
    cursor.current.style.translate = `${event.clientX}px ${event.clientY}px`;
    event.currentTarget.setAttribute("data-cursor-ready", "");
  }

  function leave(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.removeAttribute("data-cursor-ready");
    lastPointer.current = null;
  }

  return (
    <div className={`case-visual relative ${className}`}>
      {children}
      <a
        ref={link}
        className="case-visual-link"
        href={href}
        data-case-entry
        aria-label={label}
        onPointerEnter={move}
        onPointerMove={move}
        onPointerLeave={leave}
      >
        <span className="case-visual-cursor" ref={cursor} aria-hidden>
          <Icon name="arrow-up-right" />
        </span>
      </a>
    </div>
  );
}
