"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { asset } from "@/lib/asset";
import { cardSurface } from "@/lib/artwork";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/*
 * Debit card from the Moud case (Figma "Карта · текущая", 1428:55451): front with the balance and
 * back with the card details. Built from live layers so it stays sharp at any size and pixel
 * density: the Figma vectors as SVG (surface with its noise filter, the "m", the rim, the edge
 * with its shadows, icons) and real text.
 *
 * - Hover (mouse/pen): the card leans toward the cursor and a soft glare follows it.
 * - Click / Enter / Space: flips to the details and back (always turning the same way).
 * - Reduced motion: no tilt or glare, the flip becomes a quick cross-fade.
 *
 * The card is a 322 × 210 canvas scaled to the preview and centered in its tile.
 */
const W = 322;
const H = 210;
const RADIUS = 24;
const MAX_TILT = 8; // deg
const TILT_SPRING = { stiffness: 180, damping: 22, mass: 0.7 };
const FLIP = { type: "spring", stiffness: 95, damping: 16, mass: 1 } as const; // ≈0.8 s, a hint of overshoot

const ink = "var(--portfolio-palette-white)";
const textShadow = "0 2px 16px rgb(0 0 0 / 0.16)";
const rounded: CSSProperties = { fontFamily: "var(--portfolio-font-family-rounded, \"SF Pro Rounded\", sans-serif)", color: ink };

const Svg = ({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={asset(`cases/card/${name}.svg`)} fetchPriority="low" alt="" aria-hidden draggable={false} className={`block max-w-none ${className ?? ""}`} style={style} />
);

/** Edge with its drop shadows; Figma draws it 1px lower than the card and outset by the blur. */
const Edge = () => (
  <div className="absolute inset-x-0 top-px h-full">
    <Svg name="edge" className="absolute" style={{ inset: "-4.76% -6.83% -16.19% -6.83%", width: "auto", height: "auto" }} />
  </div>
);

export function NumberChip({ open, compact, digits = "3688" }: { open?: boolean; compact?: boolean; digits?: string }) {
  return (
    <span
      className="relative flex items-center justify-end gap-[4px] rounded-full px-[6px] py-[4px] backdrop-blur-[3px]"
      style={{
        background: "rgb(255 255 255 / 0.12)",
        boxShadow: "inset 0 0.75px 1px rgb(255 255 255 / 0.14), 0 2px 4px rgb(11 27 43 / 0.14)",
      }}
    >
      <span className="text-[14px] font-medium leading-[20px] tracking-[0.14px] whitespace-nowrap tabular-nums" style={compact ? undefined : { textShadow }}>
        •• {digits}
      </span>
      <Svg name={open ? "eye-slash" : "eye"} className="size-[20px] shrink-0" />
    </span>
  );
}

const BottomRow = ({ open, compact }: { open: boolean; compact?: boolean }) => (
  <div className="absolute inset-x-[16px] bottom-[16px] flex items-end justify-between">
    <NumberChip open={open} compact={compact} />
    <Svg name="mir" className="h-[24px] w-[70px]" />
  </div>
);

function Detail({ label, value, labelWide }: { label: string; value: string; labelWide?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-(--space-8)">
      <p className={`text-[12px] leading-[16px] tracking-[0.12px] ${labelWide ? "w-full" : "whitespace-nowrap"}`}>{label}</p>
      <p className="flex items-center gap-(--space-8)">
        <span className="text-[18px] font-medium leading-[24px] tracking-[-0.36px] whitespace-nowrap">{value}</span>
        <Svg name="copy" className="size-[16px]" />
      </p>
    </div>
  );
}

/** Glare: a soft light spot under the cursor, clipped to the card. */
function Glare({ x, y, strength, mirror }: { x: MotionValue<number>; y: MotionValue<number>; strength: MotionValue<number>; mirror?: boolean }) {
  const gx = useTransform(x, (v) => `${(mirror ? 1 - v : v) * 100}%`);
  const gy = useTransform(y, (v) => `${v * 100}%`);
  const bg = useMotionTemplate`radial-gradient(farthest-corner circle at ${gx} ${gy}, rgb(255 255 255 / 0.32), rgb(255 255 255 / 0.08) 35%, transparent 70%)`;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 mix-blend-soft-light"
      style={{ borderRadius: RADIUS, backgroundImage: bg, opacity: strength }}
    />
  );
}

/*
 * Volume: the faces sit THICKNESS apart in 3D and a few edge slices fill the gap, so a thin green
 * edge shows when the card leans or turns (a real card is ~0.9% of its width thick → ~3px here).
 */
const THICKNESS = 3;
const SCENE_THICKNESS = 2;
const SLICES = 5;
const EDGE = "linear-gradient(160deg, #3fcf78, #22a55a)"; // card edge, sampled from the Figma surface

function EdgeSlices({ thickness, inset = 0 }: { thickness: number; inset?: number }) {
  return Array.from({ length: SLICES }, (_, i) => {
    const z = -thickness / 2 + (thickness * (i + 0.5)) / SLICES;
    return <div key={i} aria-hidden className="absolute" style={{ inset, borderRadius: RADIUS - inset, background: EDGE, transform: `translateZ(${z}px)` }} />;
  });
}

/** Hover iridescence: a soft mint–lemon–sky band drifting across the gradient with the cursor. */
function Sheen({ x, y, strength, mirror, scene }: { x: MotionValue<number>; y: MotionValue<number>; strength: MotionValue<number>; mirror?: boolean; scene?: boolean }) {
  const width = scene ? 2.35 : 2.6;
  const height = scene ? 1.75 : 1;
  const tx = useTransform(x, (v) => W * (1 - width) * (mirror ? 1 - v : v));
  const ty = useTransform(y, (v) => H * (1 - height) * (scene ? 0.15 + v * 0.7 : 0.5));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-soft-light" style={{ borderRadius: RADIUS }}>
    <motion.div
      className="absolute top-0 left-0"
      style={{
        width: W * width, height: H * height, x: tx, y: ty,
        backgroundImage: scene
          ? "linear-gradient(118deg, transparent 12%, rgb(160 245 200 / 0.12) 27%, rgb(204 255 224 / 0.78) 43%, rgb(253 255 198 / 0.63) 50%, rgb(148 237 246 / 0.43) 63%, transparent 79%)"
          : "linear-gradient(115deg, transparent 20%, rgb(190 255 215 / 0.55) 38%, rgb(255 250 180 / 0.45) 50%, rgb(170 225 255 / 0.5) 62%, transparent 80%)",
        opacity: strength,
      }}
    />
    </div>
  );
}

function Face({ back, thickness, scene, children }: { back?: boolean; thickness: number; scene?: boolean; children: ReactNode }) {
  const content = (
    <>
      {/* Bake only the static SVG surface at 3×; text and lighting remain live.
          This avoids re-sampling procedural noise whenever the 3D layer changes. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cardSurface} width={W} height={H} alt="" aria-hidden draggable={false} loading="lazy" className="absolute inset-0 size-full" />
      {children}
    </>
  );
  return (
    <div
      className="absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]"
      style={{ transform: thickness === 0 && !back ? "none" : `${back ? "rotateY(180deg) " : ""}translateZ(${thickness / 2}px)`, ...rounded }}
    >
      {scene ? (
        <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: RADIUS, boxShadow: "0 7px 17px rgb(17 72 49 / 0.15)" }}>
          {content}
        </div>
      ) : (
        <>
          <Edge />
          {content}
        </>
      )}
    </div>
  );
}

type CardMotion = {
  x: MotionValue<number>;
  y: MotionValue<number>;
  strength: MotionValue<number>;
  angle: MotionValue<number>;
  maxTilt: number;
  rotateX?: MotionValue<number>;
  lift?: MotionValue<number>;
};

export function FlipCard({ label, flipLabel, previewScale, scene, frontArtwork, frontFace, embedded, balance = 132400, language = "en", cardNumber = "2200 7012 4589 3688", expires = "08/30", cvv = "417" }: {
  label: string;
  flipLabel: string;
  previewScale: number;
  scene?: CardMotion;
  frontArtwork?: ReactNode;
  frontFace?: ReactNode;
  embedded?: boolean;
  balance?: number;
  language?: "ru" | "en";
  cardNumber?: string;
  expires?: string;
  cvv?: string;
}) {
  const [wholeBalance, fractionBalance] = [balance.toLocaleString("ru-RU"), ""];
  const reduce = useReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);

  // Pointer over the card, 0…1 (0.5 = centre); "active" fades the effect in and out.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const active = useMotionValue(0);
  const pointerX = useSpring(px, TILT_SPRING);
  const pointerY = useSpring(py, TILT_SPRING);
  const pointerStrength = useSpring(active, TILT_SPRING);
  // Scene springs are sampled by its clock, so pause/seek cannot leave them running.
  const sx = scene?.x ?? pointerX;
  const sy = scene?.y ?? pointerY;
  const sa = scene?.strength ?? pointerStrength;
  const maxTilt = scene?.maxTilt ?? MAX_TILT;
  const isScene = Boolean(scene) || embedded;
  const thickness = isScene ? SCENE_THICKNESS : THICKNESS;
  const tiltY = useTransform(() => (sx.get() - 0.5) * 2 * maxTilt * sa.get());
  const tiltX = useTransform(() => -(sy.get() - 0.5) * 2 * maxTilt * sa.get());

  // Flip: the angle keeps growing by 180°, so the card always turns the same way.
  const localAngle = useMotionValue(0);
  const localTarget = useRef(0);
  const manualTurn = useRef({ from: 0, to: 180 });
  const angle = scene?.angle ?? localAngle;
  const [flatFront, setFlatFront] = useState(!isScene);
  const syncFlatFront = () => {
    setFlatFront(!isScene && Math.abs(sa.get()) < 0.001 && Math.abs(angle.get() % 360) < 0.001);
  };
  useMotionValueEvent(sa, "change", syncFlatFront);
  useMotionValueEvent(angle, "change", syncFlatFront);
  useMotionValueEvent(angle, "change", (value) => {
    if (scene && !angle.isAnimating()) setFlipped(Math.round(value / 180) % 2 === 1);
  });
  const fade = useTransform(angle, (a) => (Math.round(a / 180) % 2 === 1 ? 1 : 0));
  // A small lift mid-turn (peaks at 90°) gives the flip some weight.
  const frontOpacity = useTransform(fade, (f) => 1 - f);
  // The embedded card is inside a rotated and clipped phone. Explicitly select its visible
  // face so WebKit cannot show a mirrored back face through the nested 3D layers.
  const frontVisible = useTransform(fade, (f) => f === 0 ? "visible" : "hidden");
  const backVisible = useTransform(fade, (f) => f === 1 ? "visible" : "hidden");
  const lift = useTransform(angle, (a) => 1 + 0.06 * Math.abs(Math.sin((a * Math.PI) / 180)));

  const flip = () => {
    if (scene && !reduce) {
      const previous = manualTurn.current;
      const from = angle.isAnimating() ? previous.to : Math.round(angle.get() / 180) * 180;
      const target = angle.isAnimating() ? previous.from : from + 180;
      manualTurn.current = { from, to: target };
      setFlipped(target % 360 === 180);
      animate(angle, target, FLIP);
      return;
    }
    const target = localTarget.current + 180;
    localTarget.current = target;
    setFlipped(target % 360 === 180);
    if (reduce) {
      angle.set(target);
      return;
    }
    animate(angle, target, FLIP);
  };

  const onMove = (e: React.PointerEvent) => {
    if (scene || reduce || e.pointerType === "touch") return;
    const r = area.current!.getBoundingClientRect();
    px.set(Math.min(1.1, Math.max(-0.1, (e.clientX - r.left) / r.width)));
    py.set(Math.min(1.1, Math.max(-0.1, (e.clientY - r.top) / r.height)));
    active.set(1);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    active.set(0);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        ref={area}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${label}. ${flipLabel}`}
        className="relative shrink-0 cursor-pointer rounded-[24px] outline-none [-webkit-tap-highlight-color:transparent] motion-safe:transition-[scale] motion-safe:duration-100 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg-primary"
        style={{ width: W, height: H, transform: `scale(var(--case-scale, 1)) scale(${previewScale})` }}
        onPointerEnter={onMove}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={(e) => {
          if (e.defaultPrevented) return; // the click that ends a strip drag
          flip();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            flip();
          }
        }}
      >
        <motion.div
          className="absolute inset-0"
          data-card-tilt={scene ? "" : undefined}
          transformTemplate={flatFront ? () => "none" : undefined}
          style={{ rotateX: scene?.rotateX ?? tiltX, rotateY: tiltY, transformPerspective: 1100, transformStyle: flatFront ? "flat" : "preserve-3d" }}
        >
          <motion.div
            className="absolute inset-0"
            transformTemplate={flatFront ? () => "none" : undefined}
            style={reduce ? { transformStyle: "preserve-3d" } : { rotateY: angle, scale: scene?.lift ?? lift, transformStyle: flatFront ? "flat" : "preserve-3d" }}
          >
            {!reduce && !flatFront && <EdgeSlices thickness={thickness} inset={scene ? 0.5 : 0} />}
            {/* Front: balance */}
            <motion.div className="absolute inset-0" style={{ transformStyle: flatFront ? "flat" : "preserve-3d", ...(reduce ? { opacity: frontOpacity } : { visibility: frontVisible }) }}>
              <Face thickness={flatFront ? 0 : thickness} scene={isScene}>
                {frontFace}
                <Sheen x={sx} y={sy} scene={Boolean(scene)} strength={sa} />
                {!frontFace && (
                  <>
                    <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: RADIUS }}>
                      <Svg name="m" className="absolute right-[-54.15px] bottom-[-0.17px] h-[164px] w-[310.649px]" />
                    </div>
                    {frontArtwork}
                    <Svg name="rim" className="absolute inset-0 size-full" />
                    <div className="absolute top-[16px] left-[16px] flex flex-col gap-(--space-8) font-medium" style={{ textShadow }}>
                      <p className="text-[14px] leading-[20px] tracking-[0.14px] opacity-70">{language === "ru" ? "Дебетовая" : "Debit"}</p>
                      <p className="whitespace-nowrap">
                        <span className="text-[32px] leading-[40px] tracking-[-0.48px]">{wholeBalance}</span>
                        <span className="text-[24px] leading-[28px] tracking-[-0.12px] text-white/70"> ₽{fractionBalance}</span>
                      </p>
                    </div>
                    <BottomRow open={false} compact={isScene} />
                  </>
                )}
                <Glare x={sx} y={sy} strength={sa} />
              </Face>
            </motion.div>

            {/* Back: card details */}
            <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={reduce ? { opacity: fade } : { visibility: backVisible }}>
              <Face thickness={thickness} scene={isScene} back={!reduce}>
                <Sheen x={sx} y={sy} scene={Boolean(scene)} strength={sa} mirror={!reduce} />
                <div className="absolute top-[16px] left-[16px] flex w-[282px] flex-col gap-[22px]">
                  <Detail label={language === "ru" ? "Номер карты" : "Card number"} value={cardNumber} labelWide />
                  <div className="flex items-center gap-(--space-24)">
                    <Detail label={language === "ru" ? "Действует до" : "Expires"} value={expires} />
                    <Detail label="CVV" value={cvv} labelWide />
                  </div>
                </div>
                <Svg name="rim" className="absolute inset-0 size-full" />
                <BottomRow open compact={isScene} />
                <Glare x={sx} y={sy} strength={sa} mirror={!reduce} />
              </Face>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
