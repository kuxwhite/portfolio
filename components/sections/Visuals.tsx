import type { Content, Lang } from "@/lib/content";
import { Reveal } from "@/components/sections/Reveal";
import { VisualTile } from "@/components/sections/VisualTile";

const TILES = {
  "transfer-success": { height: 786, radius: 72, ru: "Подтверждение перевода с самолётиком", en: "Transfer confirmation with a paper plane" },
  cashback: { height: 627.75, radius: 72, ru: "Сводка расходов и кешбэк", en: "Spending summary and cashback" },
  shop: { height: 440, radius: 72, ru: "Подборка товаров", en: "Product collection" },
  account: { height: 541, radius: 72, ru: "Главный экран мобильного банка", en: "Mobile banking dashboard" },
  atm: { height: 224, radius: 80, ru: "Маршрут до банкомата", en: "Directions to an ATM" },
  stadium: { height: 440, radius: 72, ru: "Навигация на стадионе", en: "Stadium directions" },
  offers: { height: 715.37, radius: 72, ru: "Предложения по вкладу, кредиту и карте", en: "Savings, loan and card offers" },
  repayment: { height: 598.98, radius: 72, ru: "Погашение с текущего счёта", en: "Repayment from a current account" },
  spending: { height: 440, radius: 72, ru: "Категории расходов", en: "Spending by category" },
  "cash-loan": { height: 465, radius: 72, ru: "Предложение кредита наличными", en: "Cash loan offer" },
  "repayment-input": { height: 389, radius: 72, ru: "Ввод суммы платежа по кредиту", en: "Loan repayment amount" },
} as const;

type Tile = keyof typeof TILES;
const DESKTOP: Tile[][] = [
  ["transfer-success", "cashback", "shop"],
  ["account", "atm", "stadium", "offers"],
  ["repayment", "spending", "cash-loan", "repayment-input"],
];

// Pair tall and short artwork to keep both mobile columns close in height.
const MOBILE: Tile[][] = [
  ["transfer-success", "atm", "cashback", "stadium", "shop", "repayment-input"],
  ["account", "repayment", "spending", "cash-loan", "offers"],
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
                  media={name === "transfer-success" ? {
                    kind: "video",
                    src: "gallery/shots/transfer-success.mp4",
                    poster: "gallery/shots/transfer-success-start.webp",
                    label: tile[lang],
                  } : { kind: "image", src: `gallery/shots/${name}`, alt: tile[lang], maxDensity: 2 }} />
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
    <section id="visuals" aria-labelledby="visuals-title" className="flex flex-col items-center gap-(--portfolio-section-gap) px-(--page-padding-x) py-(--portfolio-section-gap)">
      <h2 id="visuals-title" className="type-overline text-center text-fg-primary">{t.title}</h2>
      <Columns layout={DESKTOP} className="hidden md:flex" lang={lang} />
      <Columns layout={MOBILE} className="flex md:hidden" lang={lang} />
    </section>
  );
}
