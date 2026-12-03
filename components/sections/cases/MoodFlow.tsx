"use client";

import { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";
import { AuthMotionPreview, FACE_ID_START } from "@/components/motion/AuthMotionPreview";
import { asset } from "@/lib/asset";
import { E, sample, track, useTimeline } from "@/lib/motion/timeline";
import { FlipCard, NumberChip } from "./FlipCard";

const FlowLanguage = createContext(false);
const ru: Record<string,string> = {"Debit":"Дебетовая","Premium":"Премиум","Payroll":"Зарплатная","Debit •• 3688":"Дебетовая •• 3688","Transfer":"Перевести","Top up":"Пополнить","Pay":"Оплатить","Total balance":"Общий баланс","Cards":"Карты","Accounts":"Счета","Deposits":"Вклады","Loans":"Кредиты","Card settings":"Настройки карты","Freeze card":"Заморозка карты","Off":"Выключена","On":"Включена","Change PIN":"Изменить PIN-код","Reissue card":"Перевыпустить карту","Card statement":"Выписка по карте","Rename":"Переименовать","Terms & fees":"Условия и комиссии","Block card":"Заблокировать карту"};
function useCopy() { const english = useContext(FlowLanguage); return (text:string) => english ? text : (ru[text] ?? text); }
const WIDTH = 350;
const HEIGHT = 436;
const PHONE_SCALE = 272 / 402;
const CARD_WIDTH = 217.871;
const CARD_SCALE = CARD_WIDTH / 322;
const CARD_HEADER_HEIGHT = 578 * PHONE_SCALE;
const SETTINGS_TOP = CARD_HEADER_HEIGHT + 69 * PHONE_SCALE;
const FIGMA_SCALE = 272 / 321;
const SETTINGS_SCROLL = 430.68564 * FIGMA_SCALE;
const CAROUSEL_TRAVEL = 237.49;
// Native Figma Motion timeline: dsr03kDCfjce1gVwI2N9Sy / 1854:82490.
const DURATION = 20;
const DEBIT_BALANCE = 132400;
const money = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
const STOPS = [0, 0.08, 0.17, 0.25, 0.34, 0.43, 0.53, 0.68, 0.79, 0.89, 1];

// Bake the existing tilt spring once. Playback and scrubbing sample the same
// trajectory, independent of frame rate and of the direction of the seek.
function lightSpring(values: number[]) {
  const hz = 240;
  const samples = [values[0]];
  const target = track(STOPS.map((p) => 7.3 + p * 2), values, "linear");
  let position = values[0], velocity = 0;
  for (let frame = 1; frame <= DURATION * hz; frame++) {
    const wanted = Number(sample(target, frame / hz));
    velocity += (180 * (wanted - position) - 22 * velocity) / 0.7 / hz;
    position += velocity / hz;
    samples.push(position);
  }
  return (seconds: number) => {
    const frame = Math.max(0, Math.min(samples.length - 1, seconds * hz));
    const i = Math.floor(frame);
    return samples[i] + ((samples[i + 1] ?? samples[i]) - samples[i]) * (frame - i);
  };
}
const lightTrackX = lightSpring([0.5, 0.12, 0.22, 0.86, 0.9, 0.37, 0.5, 0.5, 0.65, 0.4, 0.5]);
const lightTrackY = lightSpring([0.5, 0.36, 0.9, 0.78, 0.11, 0.18, 0.5, 0.5, 0.54, 0.43, 0.5]);
const lightTrackStrength = lightSpring([0, 0.84, 0.93, 0.88, 0.96, 0.7, 0.04, 0.26, 0.3, 0.18, 0]);

function Artwork({ name, className }: { name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(`motion/mood/${name}.svg`)} className={className} alt="" draggable={false} />
  );
}

function DesignArtwork({ name, className, width, height, alt = "" }: { name: string; className?: string; width: number; height: number; alt?: string }) {
  const english = useContext(FlowLanguage);
  const localized = !english && ["cashback-banner", "linked-account", "premium"].includes(name);
  const compact = localized && (name === "premium" || name === "cashback-banner");
  return <Image src={asset(`motion/mood/${localized ? "ru/" : ""}${name}${compact ? "-compact" : ""}.webp`)} className={className} alt={alt} width={width} height={height} draggable={false} />;
}

function ScreenHeader({ premium, sticky, glass, frost, scroll, actionOpacity }: {
  premium: MotionValue<number>;
  sticky: MotionValue<number>;
  glass: MotionValue<number>;
  frost: MotionValue<number>;
  scroll: MotionValue<number>;
  actionOpacity: MotionValue<number>;
}) {
  const copy = useCopy();
  const dotsOpacity = useTransform(sticky, (value) => 1 - value);
  const activeDotX = useTransform(premium, [0, 1], [0, 6]);
  const premiumDotOpacity = useTransform(premium, [0, 1], [1, 0]);
  const activeMiniOpacity = useTransform(frost, [0, 1], [1, 0]);
  return (
    <>
      {/* Render the layers that pass under the glass with the same scroll position.
          This keeps the blur live inside the clipped phone in Chromium and WebKit. */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[82.55px] overflow-hidden bg-[#f7f7f7]"
        style={{ opacity: glass, maskImage: "linear-gradient(#000 34%, #000e 63%, #0009 80%, transparent)" }}>
        <div className="absolute inset-0 blur-[8px]">
          <motion.div className="absolute inset-0" style={{ y: scroll }}>
            <CardActions opacity={actionOpacity} />
            <LinkedAccount />
          </motion.div>
        </div>
      </motion.div>
      <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[82.55px]"
        style={{ opacity: glass, background: "linear-gradient(to bottom, rgb(255 255 255 / 96%), rgb(255 255 255 / 92%) 62.79%, rgb(255 255 255 / 72%) 74.42%, rgb(255 255 255 / 38%) 84.88%, rgb(255 255 255 / 12%) 93.02%, transparent)" }} />
      <DesignArtwork name="sticky-back" width={30} height={30} className="absolute top-[47.02px] left-[10.49px]" />
      <motion.div aria-hidden className="absolute top-[61px] left-1/2 h-[3px] w-[28px] -translate-x-1/2" style={{ opacity: dotsOpacity }}>
        <motion.span className="absolute left-0 size-[3px] rounded-full bg-black/25" style={{ opacity: premium }} />
        <motion.span className="absolute left-[19px] size-[3px] rounded-full bg-black/25" style={{ opacity: premiumDotOpacity }} />
        <span className="absolute right-0 size-[3px] rounded-full bg-black/25" />
        <motion.span className="absolute left-0 h-full w-[16px] rounded-full bg-[#131313]" style={{ x: activeDotX }} />
      </motion.div>
      <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 top-[41.95px] h-[40.6px]" style={{ opacity: sticky }}>
        <div className="absolute top-[8.7px] left-1/2 h-[25px] w-[36px] -translate-x-1/2">
          <motion.div className="absolute inset-0" style={{ opacity: activeMiniOpacity }}>
            <DesignArtwork name="card-mini-active" width={36} height={25} />
          </motion.div>
          <motion.div className="absolute inset-0" style={{ opacity: frost }}>
            <DesignArtwork name="card-mini" width={36} height={25} />
          </motion.div>
        </div>
        <div className="absolute top-[8.12px] right-[13.53px] whitespace-nowrap text-right text-[10.83px] leading-[13.53px] font-medium">
          <p>{money.format(DEBIT_BALANCE)}</p>
          <p className="text-[8.12px] leading-[10.83px] font-normal text-[#707070]">{copy("Debit •• 3688")}</p>
        </div>
      </motion.div>
    </>
  );
}

function PremiumCard() {
  const english = useContext(FlowLanguage);
  return (
    <div aria-hidden className="pointer-events-none absolute top-[130px] left-[264.555px] text-white">
      <DesignArtwork name="premium" width={248} height={172} className="absolute top-[-6px] left-[-15px] max-w-none" />
      <div className="relative h-[210px] w-[322px] origin-top-left" style={{ transform: `scale(${CARD_SCALE})` }}>
        <div className="absolute bottom-[16px] left-[16px]">
          {english && <NumberChip compact digits="3812" />}
        </div>
      </div>
    </div>
  );
}

const actions = [
  { label: "Transfer", icon: "transfer", fill: "bg-[#22df6b]" },
  { label: "Top up", icon: "top-up", fill: "bg-white" },
  { label: "Pay", icon: "pay", fill: "bg-white" },
];

function CardActions({ opacity }: { opacity: MotionValue<number> }) {
  const copy = useCopy();
  return (
    <motion.div aria-hidden className="absolute inset-x-[24px] top-[307px] flex" style={{ opacity }}>
      {actions.map(({ label, icon, fill }) => (
        <div key={icon} className="flex flex-1 flex-col items-center gap-[8px] text-[9.5px] leading-[13.5px]">
          <span className={`grid size-[38px] place-items-center rounded-full ${fill}`}><Artwork name={icon} /></span>
          <span>{copy(label)}</span>
        </div>
      ))}
    </motion.div>
  );
}

function LinkedAccount() {
  return (
    <div className="absolute inset-x-0" style={{ top: CARD_HEADER_HEIGHT }}>
      <DesignArtwork name="linked-account" width={272} height={82} alt="Pay from •• 5690, $2,400.00" />
    </div>
  );
}

const accounts = [
  { name: "Debit", number: "3688", amount: DEBIT_BALANCE, artwork: "mini-debit" },
  { name: "Premium", number: "3812", amount: 487500, artwork: "mini-premium" },
  { name: "Payroll", number: "4185", amount: 85000, artwork: "mini-payroll" },
];
const totalWhole = money.format(accounts.reduce((total, account) => total + account.amount, 0));

function Dashboard({ slide, debitScale }: { slide: MotionValue<number>; debitScale: MotionValue<number> }) {
  const copy = useCopy();
  return (
    <>
      <div className="absolute inset-x-[10.83px] top-[47.36px] flex items-start justify-between">
        <DesignArtwork name="bank-profile" width={30} height={30} />
        <DesignArtwork name="bank-toolbar" width={66} height={31} />
      </div>
      <div className="absolute inset-x-[10.83px] top-[108.816px]">
        <p className="text-[11.5px] leading-[14.89px] tracking-[0.005em] text-[#707070]">{copy("Total balance")}</p>
        <p data-total-balance className="absolute top-[26.078px] whitespace-nowrap text-[32.48px] leading-[36.54px] font-medium tracking-[-0.03em]">{totalWhole}</p>
      </div>
        <div data-dashboard-tabs className="absolute top-[193.828px] left-[10.83px] flex h-[26.419px] gap-[10.83px] text-[13.53px] leading-[16.24px] font-medium text-[#818181]">
          <span className="relative h-full text-[#131313]">
            {copy("Cards")}<span data-tab-indicator className="absolute bottom-0 left-1/2 h-[1.353px] w-[27.065px] -translate-x-1/2 rounded-full bg-current" />
          </span>
          <span>{copy("Accounts")}</span><span>{copy("Deposits")}</span><span>{copy("Loans")}</span>
        </div>
      <motion.div data-product-cards className="absolute top-[231.073px] left-[10.83px] flex gap-[8.12px]" style={{ x: slide }}>
        {accounts.map(({ name, number, amount, artwork }) => (
          <motion.div key={number} data-product-card className="relative h-[105.55px] w-[105.55px] shrink-0 rounded-[16.24px] bg-[#efefef] p-[10.83px]" style={name === "Debit" ? { scale: debitScale } : undefined}>
            <div className="relative h-[18.945px] w-[28.418px] shrink-0">
              {/* The exports include transparent space for the shadow. Align the visible card face to the inset. */}
              <DesignArtwork name={artwork} width={125} height={87} className="absolute top-[-0.76px] left-[-1.51px] h-[21.98px] w-[31.44px] max-w-none" />
            </div>
            <div data-product-info className="absolute top-[46.945px] inset-x-[10.83px] h-[47.78px] whitespace-nowrap">
              <p className="absolute top-0 text-[9.47px] leading-[13.53px] tracking-[0.01em] text-[#818181]">{copy(name)}</p>
              <p className="absolute top-[16.264px] text-[11.5px] leading-[14.89px] font-medium tracking-[0.005em]">{money.format(amount)}</p>
              <p className="absolute top-[34.223px] text-[9.47px] leading-[13.53px] tracking-[0.01em] text-[#707070]">••{number}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
      <DesignArtwork name="cashback-banner" alt="Free card with up to 10% cashback" width={296} height={103} className="absolute top-[362.895px] left-[10.83px] h-[86.606px] w-[250.971px] rounded-[16.24px]" />
    </>
  );
}

const settings = [
  { label: "Freeze card", detail: "Off", icon: "freeze", top: 0 },
  { label: "Change PIN", icon: "pin", top: 60 },
  { label: "Reissue card", icon: "reissue", top: 120 },
  { label: "Card statement", icon: "statement", top: 180 },
  { label: "Rename", detail: "Debit", icon: "rename", top: 256 },
  { label: "Terms & fees", icon: "fees", top: 316 },
  { label: "Block card", icon: "block", top: 392 },
];

function CardSettings({ frozen, frost, press }: { frozen: boolean; frost: MotionValue<number>; press: MotionValue<number> }) {
  const copy = useCopy();
  const switchColor = useTransform(frost, [0, 1], ["#e3e3e3", "#22df6b"]);
  const thumbX = useTransform(frost, [0, 1], [0, 14]);
  return (
    <div
      className="absolute left-0 h-[940px] w-[402px] origin-top-left rounded-t-[32px] bg-white"
      style={{ top: SETTINGS_TOP, transform: `scale(${PHONE_SCALE})` }}
    >
      <p className="absolute top-6 left-4 text-[20px] leading-6 font-medium">{copy("Card settings")}</p>
      <div className="absolute inset-x-4 top-[68px] h-[436px]">
        {settings.map(({ label, detail, icon, top }) => (
          <div key={icon} className="absolute inset-x-0 flex h-11 items-center gap-3 text-[16px] leading-5" style={{ top }}>
            <DesignArtwork name={`setting-${icon}`} width={44} height={44} className="shrink-0" />
            <span className={`flex-1 ${icon === "block" ? "text-[#ff3b30]" : ""}`}>
              {copy(label)}
              {detail && <span className="mt-1 block text-[14px] leading-5 text-[#707070]">{copy(icon === "freeze" && frozen ? "On" : detail)}</span>}
            </span>
            {icon === "freeze" ? (
              <motion.span data-freeze-switch={frozen ? "on" : "off"} className="relative h-7 w-[54px] rounded-full" style={{ backgroundColor: switchColor, scale: press }}>
                <motion.span className="absolute top-0.5 left-0.5 h-6 w-9 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.08)]" style={{ x: thumbX }} />
              </motion.span>
            ) : <DesignArtwork name="setting-chevron" width={24} height={24} />}
          </div>
        ))}
        {[240, 376].map((top) => (
          <div key={top} aria-hidden className="absolute inset-x-0 h-px" style={{ top, background: "repeating-linear-gradient(to right, #efefef 0 6px, transparent 6px 12px)" }} />
        ))}
      </div>
    </div>
  );
}

const screenLift = track([0, 1.8, 2.55, 3.3, 3.8, DURATION], [0, 0, -250 * FIGMA_SCALE, -250 * FIGMA_SCALE, 0, 0], "easeInOut");
const detailScroll = track(
  [0, 12.35, 12.52, 13.32, 13.6, 15.4, 16.35, DURATION],
  [0, 0, -50 * FIGMA_SCALE, -437 * FIGMA_SCALE, -SETTINGS_SCROLL, -SETTINGS_SCROLL, 0, 0],
  "easeInOut",
);
const freezeCard = track([0, 14.25, 14.55, DURATION], [0, 0, 1, 1], E);
const enterCard = track([0, 6.6, 7.05, DURATION], [0, 0, 1, 1], E);
const authFade = track([0, 3.3, 3.8, 19.2, 19.8, DURATION], [1, 1, 0, 0, 1, 1], E);
const loopFade = track([0, 19.2, 19.8, DURATION], [0, 0, 1, 1], E);
const cardTurn = track([0, 7.3, 7.75, 8.35, 8.9, 9.3, 9.55, 10.3, 11.05, 11.8, DURATION], [0, 0, -9, 10, -5, 0, 0, 180, 180, 360, 360], "easeInOut");
const cardLift = track([0, 9.55, 9.9, 10.3, 11.05, 11.4, 11.8, DURATION], [1, 1, 1.04, 1, 1, 1.04, 1, 1], "easeInOut");
const pressScale = (at: number) => track(
  [0, at, at + 0.06, at + 0.10, at + 0.19, at + 0.25, DURATION],
  [1, 1, 0.975, 0.975, 1.004, 1, 1],
  ["linear", E, "linear", E, "easeInOut", "linear"],
);
const pickDebit = track([0, 6.38, 6.46, 6.58, DURATION], [1, 1, 0.97, 1, 1], E);
const pressFreeze = pressScale(14.12);

const getNumber = (value: ReturnType<typeof track>, time: number) => Number(sample(value, time));
const crossfade = (time: number, from: number, to: number) => Math.min(1, Math.max(0, (time - from) / (to - from)));
const smoothFade = (time: number, from: number, to: number) => {
  const progress = crossfade(time, from, to);
  return progress * progress * (3 - 2 * progress);
};

// Exact spring easing emitted by Figma get_motion_context for bounce 0.18.
const nativeSpring = (t: number) => 1 - Math.exp(-t * 7.7967) * (Math.cos(t * 5.4422) + 1.4327 * Math.sin(t * 5.4422));
const cardPitch = track([0, 7.3, 7.75, 8.35, 8.9, 9.3, DURATION], [0, 0, -6, 7, -3, 0, 0], nativeSpring);
function glide(time: number, from: number, to: number) {
  const progress = crossfade(time, from, to);
  return progress >= 1 ? 1 : nativeSpring(progress);
}

function PlaybackScrubber({ time, onSeek }: { time: MotionValue<number>; onSeek: (value: number) => void }) {
  const [position, setPosition] = useState(0);
  useMotionValueEvent(time, "change", (seconds) => setPosition(Math.round(seconds * 50) / 50));
  const formatTime = (value: number) => `0:${String(Math.floor(value)).padStart(2, "0")}`;
  return (
    <label className="flex items-center gap-3">
      <input type="range" min={0} max={DURATION} step={0.02} value={position}
        onChange={(event) => onSeek(event.currentTarget.valueAsNumber)} aria-label="Время анимации"
        aria-valuetext={`${position.toFixed(2)} с из ${DURATION} с`} className="h-8 min-w-0 flex-1 cursor-pointer accent-[#131313]" />
      <span className="text-xs text-fg-secondary tabular-nums">{formatTime(position)} / {formatTime(DURATION)}</span>
    </label>
  );
}

export function MoodFlow({ label, lab = false, english = false, desktop = false }: { label: string; lab?: boolean; english?: boolean; desktop?: boolean }) {
  const startAt = 0;
  const { time, observe, pause, play, restart, seek, playing } = useTimeline(DURATION, {
    autoplay: !lab,
    startAt,
    pauseMs: desktop ? 1200 : undefined,
  });
  const [width, height, phoneX, phoneY] = desktop ? [424, 542, 51, 52] : [WIDTH, HEIGHT, 39, 39];
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const phoneScale = scale * (desktop ? 321 / 272 : 1);
  const phoneRadius = desktop ? 48 * 272 / 321 : 44;
  const [scene, setScene] = useState(0);
  const sceneRef = useRef(0);
  const reduce = useReducedMotion();
  const angle = useMotionValue(0);
  const authTime = useMotionValue(FACE_ID_START);
  const auth = { duration: 12, time: authTime, playing, pause, play: restart, restart, seek: (seconds: number) => authTime.set(seconds), observe };
  const showCard = scene >= 3;
  const frozen = scene >= 5;
  // Retire the outgoing screen before its last subpixel-wide strip can show
  // through the incoming screen's antialiased edge at fractional preview scales.
  const homeOpacity = useTransform(time, (s) => s < 19.2
    ? (1 - getNumber(authFade, s)) * (1 - smoothFade(getNumber(enterCard, s), 0.75, 1))
    : 0);
  const homeVisibility = useTransform(time, (s) => getNumber(enterCard, s) >= 1 ? "hidden" : "visible");
  const authOpacity = useTransform(time, (s) => getNumber(authFade, s));
  const cardOpacity = useTransform(time, (s) => s < 6.6 ? 0 : 1 - getNumber(loopFade, s));
  const cardEntry = useTransform(time, (s) => getNumber(enterCard, s));
  const cardPanelX = useTransform(cardEntry, [0, 1], [272, 0]);
  const homePanelX = useTransform(cardEntry, [0, 1], [0, -24]);
  const phoneLift = useTransform(time, (s) => getNumber(screenLift, s));
  const phoneShellY = useTransform(() => phoneLift.get() * phoneScale);
  const homeX = useTransform(time, (s) => -100 * FIGMA_SCALE * (glide(s, 4.4, 5.15) - glide(s, 5.45, 6.15)));
  const homeScale = useTransform(time, (s) => getNumber(pickDebit, s));
  const debitScale = useTransform(time, (s) => getNumber(cardLift, s));
  const debitPitch = useTransform(time, (s) => getNumber(cardPitch, s));
  const contentY = useTransform(time, (s) => getNumber(detailScroll, s));
  const carouselProgress = useTransform(time, (s) => glide(s, 17.25, 18.15));
  const carouselX = useTransform(carouselProgress, (position) => -CAROUSEL_TRAVEL * position);
  const premium = useTransform(carouselProgress, (position) => smoothFade(position, 0.48, 0.995));
  const frost = useTransform(time, (s) => getNumber(freezeCard, s));
  const freezePress = useTransform(time, (s) => getNumber(pressFreeze, s));
  const actionOpacity = useTransform(() => 1 - 0.67 * frost.get() * (1 - premium.get()));
  const glassOpacity = useTransform(contentY, (scroll) => smoothFade(-scroll, 155, 330));
  const stickyOpacity = useTransform(contentY, (scroll) => smoothFade(-scroll, 208, 348));
  const lightX = useTransform(time, lightTrackX);
  const lightY = useTransform(time, lightTrackY);
  const strength = useTransform(time, lightTrackStrength);
  const manual = useRef(false);
  const resumeTimer = useRef<number | undefined>(undefined);
  const handoff = useRef<{ start: number; offset: number } | null>(null);
  const synchronized = useCallback((seconds: number) => {
    authTime.set(seconds < 19.2 ? Math.min(FACE_ID_START + seconds, 11.5) : FACE_ID_START);
    if (!manual.current) {
      const blend = handoff.current;
      const offset = blend ? blend.offset * (1 - smoothFade(seconds, blend.start, blend.start + 0.5)) : 0;
      angle.set(getNumber(cardTurn, seconds) + offset);
      if (blend && seconds >= blend.start + 0.5) handoff.current = null;
    }
    const next = seconds < 3.3 || seconds >= 19.8 ? 0 : seconds < 6.6 ? 2 : seconds < 13.2 ? 3 : seconds < 14.25 ? 4 : seconds < 17.65 ? 5 : 6;
    if (next !== sceneRef.current) {
      sceneRef.current = next;
      setScene(next);
    }
  }, [angle, authTime]);
  useMotionValueEvent(time, "change", synchronized);
  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setScale(entry.contentRect.width / width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  const attachStage = useCallback((element: HTMLDivElement | null) => {
    stage.current = element;
    observe(element);
  }, [observe]);

  function replay() {
    handoff.current = null;
    manual.current = false;
    angle.stop();
    synchronized(startAt);
    restart();
  }

  function takeOverCard() {
    handoff.current = null;
    manual.current = true;
    pause();
    if (!lab && !reduce) {
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = window.setTimeout(resumePlayback, 4000);
    }
  }
  function scrub(seconds: number) {
    handoff.current = null;
    pause();
    manual.current = false;
    angle.stop();
    seek(seconds);
    synchronized(seconds);
  }

  function togglePlayback() {
    if (playing) pause();
    else if (time.get() >= DURATION - 0.1) replay();
    else resumePlayback();
  }

  function resumePlayback() {
    const seconds = time.get();
    if (manual.current) {
      angle.stop();
      const scripted = getNumber(cardTurn, seconds);
      handoff.current = { start: seconds, offset: angle.get() - scripted };
    }
    manual.current = false;
    angle.stop();
    synchronized(seconds);
    play();
  }
  const playbackLabel = playing ? (english ? "Pause" : "Пауза") : (english ? "Replay" : "Воспроизвести");

  return (
    <FlowLanguage.Provider value={english}><div className="relative w-full">
      <div ref={attachStage} role="group" aria-label={label} className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}`, borderRadius: 80 * scale, background: desktop ? "#f7f7f7" : "#efefef" }} data-mood-stage data-flow-scene={scene}>
        {/* Keep the border in the final coordinate space so it is always 2 CSS px. */}
        <motion.div aria-hidden className="pointer-events-none absolute z-10 border-2 border-black/8" style={{ left: phoneX * scale - 2, top: phoneY * scale - 2, width: 272 * phoneScale + 4, height: 591.36 * phoneScale + 4, borderRadius: phoneRadius * phoneScale + 2, y: reduce ? 0 : phoneShellY }} />
        <div className="absolute h-[591.36px] w-[272px] origin-top-left" style={{ left: phoneX * scale, top: phoneY * scale, transform: `scale(${phoneScale})` }}>
          <motion.div className="absolute inset-0 overflow-hidden bg-[#f7f7f7] text-[#131313]" style={{ borderRadius: phoneRadius, y: reduce ? 0 : phoneLift, fontFamily: "var(--portfolio-font-family-rounded, \"SF Pro Rounded\", sans-serif)" }} data-mood-phone>
            <motion.div className="absolute inset-0" style={{ opacity: reduce ? 0 : authOpacity }} aria-hidden={showCard || Boolean(reduce) || scene === 2}>
              <AuthMotionPreview layout="flow" timeline={auth} english={english} faceOnly />
            </motion.div>
            <motion.div className="pointer-events-none absolute inset-0 bg-[#f7f7f7]" style={{ opacity: reduce ? 0 : homeOpacity, visibility: reduce ? "hidden" : homeVisibility, x: reduce ? 0 : homePanelX }} aria-hidden={scene !== 2 || Boolean(reduce)}>
              <Dashboard slide={homeX} debitScale={homeScale} />
            </motion.div>
            <motion.div className="absolute inset-0 bg-[#f7f7f7]" style={{ opacity: reduce ? 1 : cardOpacity, x: reduce ? 0 : cardPanelX }} inert={!(reduce || showCard)} aria-hidden={!(reduce || showCard)}>
              <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : contentY }}>
                <motion.div className="absolute inset-0" style={{ x: reduce ? 0 : carouselX }}>
                  <PremiumCard />
                  <motion.div className="absolute top-[130px] left-[27.065px] h-[142.09px] w-[217.871px]" inert={!reduce && (scene === 4 || scene === 6)} onClickCapture={takeOverCard} onKeyDownCapture={(event) => { if (event.key === "Enter" || event.key === " ") takeOverCard(); }}>
                    <FlipCard language={english ? "en" : "ru"} label={english ? "Debit" : "Дебетовая"} flipLabel="Show or hide card details" previewScale={CARD_SCALE} balance={DEBIT_BALANCE} cardNumber="2200 7012 4589 3688" expires="08/30" cvv="417" scene={{ x: lightX, y: lightY, strength, angle, maxTilt: 0, rotateX: debitPitch, lift: debitScale }}
                      frontArtwork={
                        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: frost }}>
                          <div className="absolute inset-0 bg-[#808080]/18 mix-blend-saturation" />
                          <DesignArtwork name="frost" width={322} height={210} className="absolute inset-0" />
                          <DesignArtwork name="frostBadge" width={56} height={56} className="absolute top-2 right-2" />
                        </motion.div>
                      }
                    />
                  </motion.div>
                  <div aria-hidden className="absolute top-[130px] left-[502px] h-[142px] w-[218px] rounded-[16px] bg-[#8e857c]" />
                </motion.div>
                <CardActions opacity={actionOpacity} />
                <LinkedAccount />
                <CardSettings frozen={frozen} frost={frost} press={freezePress} />
              </motion.div>
              <ScreenHeader premium={premium} sticky={stickyOpacity} glass={glassOpacity} frost={frost} scroll={contentY} actionOpacity={actionOpacity} />
            </motion.div>
            <div aria-hidden className="pointer-events-none absolute top-0 left-0 z-1 w-[310px] origin-top-left scale-[0.877419]">
              <Image src={asset("motion/auth/status-bar.svg")} width={310} height={48} alt="" draggable={false} />
            </div>
          </motion.div>
        </div>
      </div>
      {lab && !reduce && <PlaybackScrubber time={time} onSeek={scrub} />}
      {lab && !reduce && (
        <button type="button" onClick={togglePlayback} aria-label={playbackLabel}
          className="mx-auto mt-1 block min-h-11 rounded-full bg-bg-subtle px-5 type-label motion-reduce:hidden focus-visible:outline-2"
        >
          {playbackLabel}
        </button>
      )}
    </div></FlowLanguage.Provider>
  );
}
