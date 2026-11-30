import { LoopingVideo } from "@/components/ui/LoopingVideo";
import { asset } from "@/lib/asset";

const media = (file: string) => asset(`moud-case/${file}`);
const loop = { pauseMs: 1200, restartFadeMs: 280 };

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
