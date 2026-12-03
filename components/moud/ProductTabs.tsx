"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { FlipCard } from "@/components/sections/cases/FlipCard";
import { asset } from "@/lib/asset";
import type { Lang } from "@/lib/content";

const products = [
  { id: "card", ru: ["Карта", "Экран дебетовой карты"], en: ["Card", "Debit card screen"] },
  { id: "loan", ru: ["Кредит", "Экран кредита с графиком платежей"], en: ["Loan", "Loan repayment screen"] },
  { id: "account", ru: ["Счёт", "Экран платёжного счёта"], en: ["Account", "Current account screen"] },
] as const;

const screenTransition = { duration: 0.22, ease: [0.32, 0.72, 0, 1] } as const;
const indicatorTransition = { type: "spring", duration: 0.32, bounce: 0.12 } as const;

function ProductCard({ lang }: { lang: Lang }) {
  const slot = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>();

  useEffect(() => {
    const element = slot.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 322));
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  const face = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(`moud-case/${lang}/product-card-face.webp`)} alt="" aria-hidden draggable={false} width={322} height={210} loading="lazy" className="absolute inset-0 size-full" />
  );

  return (
    <div className="moud-product-card" ref={slot}>
      {scale ? (
        <FlipCard
          label={lang === "ru" ? "Дебетовая карта" : "Debit card"}
          flipLabel={lang === "ru" ? "Перевернуть карту" : "Flip the card"}
          previewScale={scale}
          embedded
          language={lang}
          balance={132400}
          frontFace={face}
        />
      ) : face}
    </div>
  );
}

export function ProductTabs({ lang }: { lang: Lang }) {
  const [selected, setSelected] = useState<(typeof products)[number]["id"]>("card");
  const reduce = useReducedMotion();
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const id = useId();

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = products.length;
    const indexByKey: Record<string, number> = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    };
    const next = indexByKey[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(products[next].id);
    controls.current[next]?.focus();
  }

  return (
    <div className="moud-product">
      <div className="moud-product-stage">
        <div className="moud-product-phone">
          {products.map((product) => {
            const active = selected === product.id;
            return (
              <motion.div
                className="moud-product-panel"
                key={product.id}
                role="tabpanel"
                id={`${id}-${product.id}-panel`}
                aria-labelledby={`${id}-${product.id}-tab`}
                aria-hidden={!active}
                inert={!active}
                initial={false}
                animate={{ opacity: active ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : screenTransition}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(`moud-case/${lang}/product-${product.id}-screen.webp`)}
                  width={402}
                  height={874}
                  alt={product[lang][1]}
                  loading="lazy"
                />
                {product.id === "card" && <ProductCard lang={lang} />}
              </motion.div>
            );
          })}
        </div>
      </div>
      <LayoutGroup id={id}>
        <div className="moud-product-tabs" role="tablist" aria-label={lang === "ru" ? "Экраны продуктов" : "Product screens"}>
          {products.map(({ id: product, [lang]: [label] }, index) => (
          <button
            key={product}
            ref={(el) => { controls.current[index] = el; }}
            type="button"
            role="tab"
            id={`${id}-${product}-tab`}
            aria-controls={`${id}-${product}-panel`}
            aria-selected={selected === product}
            tabIndex={selected === product ? 0 : -1}
            onClick={() => setSelected(product)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {selected === product && (
              <motion.span
                className="moud-tab-indicator"
                aria-hidden
                layoutId="selected-product"
                transition={reduce ? { duration: 0 } : indicatorTransition}
              />
            )}
            <span className="relative">{label}</span>
          </button>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
