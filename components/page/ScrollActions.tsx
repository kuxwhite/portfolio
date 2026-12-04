"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

export function ScrollActions({ revealAfter, back, switchToTopAt, revealTopNearEndOf, topLabel, label }: {
  revealAfter: string;
  back?: { href: string; label: string };
  switchToTopAt?: string;
  revealTopNearEndOf?: string;
  topLabel: string;
  label: string;
}) {
  const [visible, setVisible] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const isCase = Boolean(back);

  useEffect(() => {
    const intro = document.getElementById(revealAfter);
    const topTrigger = document.getElementById(switchToTopAt ?? revealTopNearEndOf ?? "");
    if (!intro || !topTrigger) return;
    let frame = 0;
    let start = 0;
    let switchAt = 0;
    let shown: boolean | undefined;
    let topShown: boolean | undefined;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const next = isCase ? y > start : y >= start;
      const nextTop = y >= switchAt;
      if (next !== shown) {
        shown = next;
        setVisible(next);
      }
      if (nextTop !== topShown) {
        topShown = nextTop;
        setShowTop(nextTop);
      }
    };
    const measure = () => {
      const viewport = window.innerHeight;
      const y = window.scrollY;
      const introBounds = intro.getBoundingClientRect();
      start = isCase ? Math.max(0, introBounds.top + y - viewport) : introBounds.bottom + y;
      const topBounds = topTrigger.getBoundingClientRect();
      switchAt = isCase
        ? topBounds.top + y - viewport / 2
        : topBounds.bottom + y - viewport * 1.25;
      if (!frame) update();
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    resize.observe(intro);
    resize.observe(topTrigger);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, [revealAfter, isCase, switchToTopAt, revealTopNearEndOf]);

  return (
    <nav className="scroll-actions" aria-label={label} inert={!visible} data-visible={visible || undefined}>
      {back ? (
        <Button href={showTop ? "#page-top" : back.href}
          data-case-back={showTop ? undefined : ""} data-scroll-top={showTop ? "" : undefined}
          variant="secondary" size="sm" content="icon" aria-label={showTop ? topLabel : back.label}
          icon={<Icon name="arrow-left" className="scroll-action-rotating-arrow" />} />
      ) : (
        <Button href="#page-top" data-scroll-top data-revealed={showTop || undefined}
          variant="secondary" size="sm" content="icon" aria-label={topLabel}
          className="scroll-action-top" tabIndex={showTop ? 0 : -1} aria-hidden={!showTop}
          icon={<Icon name="arrow-up" />} />
      )}
      <Button href={links.telegram} target="_blank" rel="noopener noreferrer" size="sm" content="text-icon" label="Telegram" className="telegram-shine ml-auto pr-2.5! text-[16px]!" icon={<Icon name="paperplane" />} />
    </nav>
  );
}
