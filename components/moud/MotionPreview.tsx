import { LoopingVideo } from "@/components/ui/LoopingVideo";
import { asset } from "@/lib/asset";

const media = (file: string) => asset(`moud-case/${file}`);
const loop = { pauseMs: 1200, restartFadeMs: 280 };

export function MoudCover({ label }: { label: string }) {
  return (
    <div className="moud-cover">
      <picture>
        <source media="(min-width: 768px)" srcSet={media("cover-desktop.webp")} />
        <img src={media("cover-mobile.webp")} alt={label} width={390} height={406} fetchPriority="high" />
      </picture>
      <LoopingVideo source={media("cover-mobile.mp4")} desktopSource={media("cover-desktop.mp4")} {...loop} aria-hidden />
    </div>
  );
}

export function MoudFlowPreview({ flow, label }: { flow: "loan" | "transfer"; label: string }) {
  const poster = media(`${flow}.webp?v=3`);
  return (
    <figure className="moud-flow">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={402} height={874} alt="" aria-hidden loading="lazy" />
      <LoopingVideo
        source={media(`${flow}.mp4?v=3`)}
        poster={poster}
        width={402}
        height={874}
        aria-label={label}
        {...loop}
      />
    </figure>
  );
}
