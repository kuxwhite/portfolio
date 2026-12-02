import { artworkSources } from "@/lib/artwork";
import { CaseStrip } from "./CaseStrip";
import { CasePreviewLink } from "./CasePreviewLink";
import { FlipCard } from "./FlipCard";
import { MoodFlow } from "./MoodFlow";
import type { Content } from "@/lib/content";

const artwork = {
  overview: { file: "case-overview", width: 232, height: 226, sizes: "(min-width: 1392px) 232px, calc((100vw - 168px) * 232 / 1224)" },
  map: { file: "case-map", width: 176, height: 226, sizes: "(min-width: 1392px) 176px, calc((100vw - 168px) * 176 / 1224)" },
  settings: { file: "case-settings", width: 424, height: 542, sizes: "(min-width: 1392px) 424px, calc((100vw - 120px) / 3)" },
  mobileOverview: { file: "mobile-overview", width: 191, height: 173, sizes: "calc((min(100vw, 520px) - 48px) * 191 / 342)" },
  mobileMap: { file: "mobile-map", width: 151, height: 173, sizes: "calc((min(100vw, 520px) - 48px) * 151 / 342)" },
};

function PreviewImage({ name, alt, lang }: { lang: string; name: keyof typeof artwork; alt: string }) {
  const { file, width, height, sizes } = artwork[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...artworkSources(`cases/screen-1/${lang === "ru" ? "ru/" : ""}${file}`, width)} sizes={sizes}
      width={width} height={height} alt={alt} loading="lazy" decoding="async" fetchPriority="low"
      draggable={false} className="block h-auto w-full" />
  );
}

export function MoodNavigation({ t, href }: { t: Content["cases"]; href: string }) {
  const lang = t.stripLabel === "Case screens" ? "en" : "ru";
  const linkLabel = `${t.cta} Moud`;
  return (
    <>
      <div className="hidden w-full justify-center md:flex">
        <CaseStrip label={t.stripLabel} linkLabel={linkLabel} href={href}>
          <div className="case-auth">
            <MoodFlow label={t.stripLabel} english={t.stripLabel === "Case screens"} desktop />
          </div>
          <div className="case-middle">
            <div className="case-debit">
              <FlipCard language={t.stripLabel === "Case screens" ? "en" : "ru"} label={t.previews.debit} flipLabel={t.cardFlip} previewScale={276 / 322} />
            </div>
            <PreviewImage lang={lang} name="overview" alt={t.previews.overview} />
            <PreviewImage lang={lang} name="map" alt={t.previews.map} />
          </div>
          <div className="case-settings">
            <PreviewImage lang={lang} name="settings" alt={t.previews.settings} />
          </div>
        </CaseStrip>
      </div>
      <div className="case-mobile flex w-full max-w-[520px] flex-col gap-2 px-(--page-padding-x) md:hidden">
        <CasePreviewLink label={linkLabel} href={href} className="flex flex-col gap-2">
          <MoodFlow label={t.stripLabel} english={t.stripLabel === "Case screens"} />
          <div className="grid grid-cols-[minmax(0,191fr)_minmax(0,151fr)] items-start gap-2">
            <div className="overflow-hidden rounded-[32px] bg-[#f7f7f7]">
              <PreviewImage lang={lang} name="mobileOverview" alt={t.previews.overview} />
            </div>
            <div className="overflow-hidden rounded-[32px] bg-[#f7f7f7]">
              <PreviewImage lang={lang} name="mobileMap" alt={t.previews.map} />
            </div>
          </div>
        </CasePreviewLink>
      </div>
    </>
  );
}
