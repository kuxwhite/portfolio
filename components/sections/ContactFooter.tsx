import type { ReactNode } from "react";
import { HeroDoodle } from "@/components/hero/HeroDoodle";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { asset } from "@/lib/asset";
import { content, type Lang } from "@/lib/content";
import { links } from "@/lib/site";

export function ContactFooter({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <footer id="page-contact" className="grid justify-items-center gap-6 px-(--page-padding-x) pt-12 pb-14 text-center md:gap-12 md:py-[100px]">
      <HeroDoodle label={content[lang].hero.doodleLabel} />
      <p className="type-body-l max-w-(--portfolio-content-max-width) max-md:leading-6">{children}</p>
      <div className="flex gap-2">
        <Button href={links.email} size="sm" variant="secondary" content="text-icon" label="Email" className="pr-2.5! text-[16px]!" icon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset("moud-case/email.svg")} width={20} height={20} alt="" />
        } />
        <Button href={links.telegram} size="sm" content="text-icon" label="Telegram" className="pr-2.5! text-[16px]!" icon={<Icon name="paperplane" />} />
      </div>
    </footer>
  );
}
