"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

export function CasePreviewLink({ label, children, className = "" }: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const cursor = useRef<HTMLSpanElement>(null);

  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !cursor.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    cursor.current.style.translate = `${event.clientX - box.left}px ${event.clientY - box.top}px`;
    event.currentTarget.dataset.cursorReady = "true";
  }

  return (
    <div className={`case-visual relative ${className}`}>
      {children}
      <a
        className="case-visual-link"
        href={links.caseMoud}
        aria-label={label}
        onPointerEnter={move}
        onPointerMove={move}
      >
        <span className="case-visual-cursor" ref={cursor} aria-hidden>
          <Icon name="arrow-up-right" />
        </span>
      </a>
    </div>
  );
}
