"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FlipCard } from "@/components/sections/cases/FlipCard";
import { asset } from "@/lib/asset";

const products = [
  { id: "card", label: "Карта", alt: "Экран дебетовой карты" },
  { id: "loan", label: "Кредит", alt: "Экран кредита с графиком платежей" },
  { id: "account", label: "Счёт", alt: "Экран платёжного счёта" },
] as const;

function ProductCard() {
  const slot = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = slot.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 322));
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  return (
    <div className="moud-product-card" ref={slot}>
      <FlipCard
        label="Дебетовая карта"
        flipLabel="Перевернуть карту"
        previewScale={scale}
        embedded
        frontFace={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset("moud-case/product-card-face.webp")} alt="" aria-hidden draggable={false} width={322} height={210} className="absolute inset-0 size-full" />
        }
      />
    </div>
  );
}

export function ProductTabs() {
  const [selected, setSelected] = useState<(typeof products)[number]["id"]>("loan");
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
      {products.map((product) => (
        <div
          className="moud-product-stage"
          key={product.id}
          role="tabpanel"
          id={`${id}-${product.id}-panel`}
          aria-labelledby={`${id}-${product.id}-tab`}
          hidden={selected !== product.id}
        >
          <div className="moud-product-phone">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset(`moud-case/product-${product.id}-screen.webp`)}
              width={402}
              height={874}
              alt={product.alt}
              loading="lazy"
            />
            {product.id === "card" && selected === "card" && <ProductCard />}
          </div>
        </div>
      ))}
      <div className="moud-product-tabs" role="tablist" aria-label="Экраны продуктов">
        {products.map(({ id: product, label }, index) => (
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
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
