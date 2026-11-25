import { asset } from "@/lib/asset";
import { AuthMotionPreview } from "@/components/motion/AuthMotionPreview";
import { CaseStrip } from "./CaseStrip";
import { FlipCard } from "./FlipCard";
import { MoodFlow } from "./MoodFlow";
import type { Content } from "@/lib/content";

const artwork = {
  overview: { file: "case-overview", width: 232, height: 226 },
  map: { file: "case-map", width: 176, height: 226 },
  settings: { file: "case-settings", width: 424, height: 542 },
  mobileOverview: { file: "mobile-overview", width: 191, height: 173 },
  mobileMap: { file: "mobile-map", width: 151, height: 173 },
};

function PreviewImage({ name, alt }: { name: keyof typeof artwork; alt: string }) {
  const { file, width, height } = artwork[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(`cases/screen-1/${file}.webp`)} width={width} height={height} alt={alt}
      loading="lazy" fetchPriority="low" draggable={false} className="block h-auto w-full" />
  );
}

export function MoodNavigation({ t }: { t: Content["cases"] }) {
  return (
    <>
      <div className="hidden w-full justify-center md:flex">
        <CaseStrip label={t.stripLabel}>
          <div className="case-auth">
            <AuthMotionPreview label={t.previews.auth} layout="navigation" />
          </div>
          <div className="case-middle">
            <div className="case-debit">
              <FlipCard label={t.previews.debit} flipLabel={t.cardFlip} previewScale={276 / 322} />
            </div>
            <PreviewImage name="overview" alt={t.previews.overview} />
            <PreviewImage name="map" alt={t.previews.map} />
          </div>
          <div className="case-settings">
            <PreviewImage name="settings" alt={t.previews.settings} />
          </div>
        </CaseStrip>
      </div>
      <div className="case-mobile flex w-full max-w-[520px] flex-col gap-2 px-(--page-padding-x) md:hidden">
        <MoodFlow label={t.stripLabel} english={t.stripLabel === "Case screens"} />
        <div className="grid grid-cols-[minmax(0,191fr)_minmax(0,151fr)] items-start gap-2">
          <PreviewImage name="mobileOverview" alt={t.previews.overview} />
          <PreviewImage name="mobileMap" alt={t.previews.map} />
        </div>
      </div>
    </>
  );
}
