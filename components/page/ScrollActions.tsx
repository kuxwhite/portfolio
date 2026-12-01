"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

export function ScrollActions({ revealAfter, back, label }: {
  revealAfter: string;
  back?: { href: string; label: string };
  label: string;
}) {
  const [visible, setVisible] = useState(false);
  const isCase = Boolean(back);

  useEffect(() => {
    const intro = document.getElementById(revealAfter);
    const contact = document.getElementById("page-contact");
    if (!intro || !contact) return;
    let frame = 0;
    let start = 0;
    let end = 0;
    let shown: boolean | undefined;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const next = (isCase ? y > start : y >= start) && y <= end;
      if (next === shown) return;
      shown = next;
      setVisible(next);
    };
    const measure = () => {
      const viewport = window.innerHeight;
      const y = window.scrollY;
      const introBounds = intro.getBoundingClientRect();
      start = isCase ? Math.max(0, introBounds.top + y - viewport) : introBounds.bottom + y;
      end = contact.getBoundingClientRect().top + y - viewport;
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
    resize.observe(contact);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, [revealAfter, isCase]);

  return (
    <nav className="scroll-actions" aria-label={label} inert={!visible} data-visible={visible || undefined}>
      {back && (
        <Button href={back.href} data-case-back variant="secondary" size="sm" content="icon" aria-label={back.label} icon={<Icon name="arrow-left" />} />
      )}
      <Button href={links.telegram} size="sm" content="text-icon" label="Telegram" className="ml-auto pr-2.5! text-[16px]!" icon={<Icon name="paperplane" />} />
    </nav>
  );
}
