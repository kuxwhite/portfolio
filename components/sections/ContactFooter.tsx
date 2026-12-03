import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Lang } from "@/lib/content";

export function ContactFooter({ lang }: { lang: Lang }) {
  return (
    <footer id="page-contact" className="flex justify-center px-(--page-padding-x) pt-12 pb-14 md:py-20">
      <Button href="#page-top" size="sm" variant="secondary" content="text-icon" className="pr-2.5! text-[16px]!"
        label={lang === "ru" ? "Вернуться наверх" : "Back to top"} icon={<Icon name="arrow-up" />} />
    </footer>
  );
}
