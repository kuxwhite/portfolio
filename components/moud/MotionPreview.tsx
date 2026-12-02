import { LoopingVideo } from "@/components/ui/LoopingVideo";
import type { Lang } from "@/lib/content";
import { asset } from "@/lib/asset";

const media = (file: string) => asset(`moud-case/${file}`);
const loop = { pauseMs: 1200, restartFadeMs: 280 };

export function MoudFlowPreview({ flow, label, lang }: { lang: Lang; flow: "loan" | "transfer"; label: string }) {
  const poster = media(`${lang}/${flow}.webp`);
  return (
    <figure className="moud-flow">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={402} height={874} alt="" aria-hidden loading="lazy" />
      <LoopingVideo
        source={media(`${lang}/${flow}.mp4`)}
        fallbackSource={media(`${lang}/${flow}.webm`)}
        poster={poster}
        width={402}
        height={874}
        aria-label={label}
        {...loop}
      />
    </figure>
  );
}
