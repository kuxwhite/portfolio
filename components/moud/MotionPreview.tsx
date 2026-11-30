import { LoopingVideo } from "@/components/ui/LoopingVideo";
import { asset } from "@/lib/asset";

const media = (file: string) => asset(`moud-case/${file}`);

export function MoudCover() {
  return (
    <div className="moud-cover">
      <picture>
        <source media="(min-width: 768px)" srcSet={media("cover-desktop.webp")} />
        <img src={media("cover-mobile.webp")} alt="Экраны мобильного банка Moud" width={390} height={406} fetchPriority="high" />
      </picture>
      <LoopingVideo source={media("cover-mobile.mp4")} desktopSource={media("cover-desktop.mp4")} aria-hidden />
    </div>
  );
}

export function MoudFlowPreview({ flow, label }: { flow: "loan" | "transfer"; label: string }) {
  return (
    <figure className="moud-flow">
      <LoopingVideo
        source={media(`${flow}.mp4?v=2`)}
        poster={media(`${flow}.webp?v=2`)}
        width={402}
        height={874}
        aria-label={label}
      />
    </figure>
  );
}
