import type { Content, Lang } from "@/lib/content";
import { Reveal } from "@/components/sections/Reveal";
import { VisualTile } from "@/components/sections/VisualTile";

const TILES = {
  face: { height: 786, radius: 72, maxDensity: 2, ru: "Вход по Face ID", en: "Face ID sign-in" },
  summary: { height: 306, radius: 44, ru: "Сводка расходов и кешбэк", en: "Spending summary and cashback" },
  shop: { height: 440, radius: 44, ru: "Подборка товаров", en: "Product collection" },
  stadium: { height: 440, radius: 44, ru: "Навигация на стадионе", en: "Stadium directions" },
  balance: { height: 541, radius: 64, maxDensity: 2, ru: "Главный экран мобильного банка", en: "Mobile banking dashboard" },
  map: { height: 224, radius: 80, ru: "Маршрут до банкомата", en: "Directions to an ATM" },
  payment: { height: 598.9789, radius: 44, maxDensity: 2, ru: "Погашение с текущего счёта", en: "Repayment from a current account" },
  spending: { height: 440, radius: 44, ru: "Категории расходов", en: "Spending by category" },
  currency: { height: 309, radius: 72, ru: "Обмен валюты", en: "Currency exchange" },
} as const;

type Tile = keyof typeof TILES;
const DESKTOP: Tile[][] = [
  ["face", "summary", "shop"],
  ["stadium", "balance", "map"],
  ["payment", "spending", "currency"],
];

// Pair tall and short artwork to keep both mobile columns close in height.
const MOBILE: Tile[][] = [
  ["stadium", "balance", "summary", "shop", "currency"],
  ["face", "payment", "spending", "map"],
];

function Columns({ layout, className, lang }: { layout: Tile[][]; className: string; lang: Lang }) {
  return (
    <div className={`w-full max-w-[1352px] items-start gap-2 md:gap-4 ${className}`}>
      {layout.map((column, index) => (
        <div key={column[0]} className="flex min-w-0 flex-1 flex-col gap-2 md:gap-4">
          {column.map((name) => {
            const tile = TILES[name];
            return (
              <Reveal key={name} column={index}>
                <VisualTile ratio={[440, tile.height]} radius={tile.radius}
                  media={{ kind: "image", src: `gallery/${name}`, alt: tile[lang], maxDensity: "maxDensity" in tile ? tile.maxDensity : undefined }} />
              </Reveal>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function Visuals({ t, lang }: { t: Content["visuals"]; lang: Lang }) {
  return (
    <section aria-labelledby="visuals-title" className="flex flex-col items-center gap-(--portfolio-section-gap) px-(--page-padding-x) py-(--portfolio-section-gap)">
      <h2 id="visuals-title" className="type-overline text-center text-fg-primary">{t.title}</h2>
      <Columns layout={DESKTOP} className="hidden md:flex" lang={lang} />
      <Columns layout={MOBILE} className="flex md:hidden" lang={lang} />
    </section>
  );
}
