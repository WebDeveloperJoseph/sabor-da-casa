"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { GiftBoxIllustration, SnowCapTop } from "./FestiveDecorations";

type PromoSlide = {
  id: string;
  tag: string;
  title: string;
  showGiftIcon?: boolean;
  subtitle: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  actionTarget: "cardapio" | "monte-pizza";
};

const PROMO_SLIDES: PromoSlide[] = [
  {
    id: "combo-natalino",
    tag: "COMBO NATALINO & FIM DE ANO",
    title: "Pizza Grande Especial + Borda Recheada + Guaraná 2L!",
    showGiftIcon: true,
    subtitle: "Ganhe uma mini pizza doce natalina de brinde!",
    ctaLabel: "Pedir Agora",
    image: "/img/pizzas/calabresa.jpeg",
    imageAlt: "Pizza grande especial de Natal Sabor da Casa",
    actionTarget: "cardapio",
  },
  {
    id: "ceia-em-familia",
    tag: "ESPECIAL DE BOAS FESTAS",
    title: "Monte sua Pizza de Natal com até 2 sabores + Borda Recheada!",
    subtitle: "Massa artesanal quentinha direto do forno para sua ceia.",
    ctaLabel: "Montar Agora",
    image: "/img/pizzas/frango com bacon.jpeg",
    imageAlt: "Pizza artesanal de frango com bacon Sabor da Casa",
    actionTarget: "monte-pizza",
  },
  {
    id: "doces-de-natal",
    tag: "SOBREMESAS FESTIVAS",
    title: "Pizzas Doces Artesanais para adoçar a sua noite de Natal!",
    subtitle: "Chocolate ao leite, Banana Nevada, 2 Amores e muito mais.",
    ctaLabel: "Ver Sabores",
    image: "/img/pizzas/chocolate ao leite.jpeg",
    imageAlt: "Pizza doce artesanal de chocolate Sabor da Casa",
    actionTarget: "cardapio",
  },
];

export function PromoNatalCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleAction = (target: PromoSlide["actionTarget"]) => {
    if (target === "monte-pizza") {
      const btn = document.querySelector<HTMLButtonElement>(
        '[data-testid="monte-sua-pizza"]',
      );
      if (btn) {
        btn.click();
        return;
      }
    }
    const cardapio = document.getElementById("cardapio");
    cardapio?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goPrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length,
    );
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = touchStartX.current - endX;
      if (Math.abs(delta) > 40) {
        if (delta > 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  return (
    <section
      aria-label="Promoções de Natal"
      className="anim-fade-up anim-d-120 relative mx-auto max-w-3xl pb-3 pt-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Relative wrapper allowing snow caps to sit crisply on top edges */}
      <div className="relative">
        {/* Fluffy white snow caps on top-left and top-right corners */}
        <SnowCapTop className="pointer-events-none absolute -left-0.5 -top-1.5 z-30 h-auto w-28 drop-shadow-[0_2px_4px_rgba(60,20,10,0.18)] sm:w-40" />
        <SnowCapTop className="pointer-events-none absolute -right-0.5 -top-1.5 z-30 h-auto w-24 -scale-x-100 drop-shadow-[0_2px_4px_rgba(60,20,10,0.18)] sm:w-36" />

        <div className="relative overflow-hidden rounded-2xl shadow-[0_10px_28px_rgba(110,12,16,0.22)] ring-1 ring-[#d8b580]/55">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {PROMO_SLIDES.map((slide) => (
              <div
                key={slide.id}
                className="relative min-h-[172px] w-full shrink-0 overflow-hidden bg-[#7e060c] text-white sm:min-h-[212px]"
              >
                {/* Right-side pizza photo layer (occupies right ~48% so curved divider overlaps cleanly) */}
                <div className="absolute inset-y-0 right-0 w-[48%] overflow-hidden sm:w-[47%]">
                  <Image
                    src={slide.image}
                    alt={slide.imageAlt}
                    fill
                    sizes="(max-width: 640px) 50vw, 380px"
                    className="object-cover object-center"
                  />
                  {/* Warm subtle vignette */}
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#3a0507]/35 via-transparent to-black/15" />

                  {/* Real cleaned pine + pinecone + holly + red ribbon in top-right corner */}
                  <Image
                    src="/img/natal/pinheiro-canto.webp"
                    alt=""
                    width={328}
                    height={230}
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-1 z-10 h-auto w-24 select-none drop-shadow sm:w-32"
                  />
                </div>

                {/* Left-side crimson background with sweeping golden curved divider arc */}
                <svg
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                  viewBox="0 0 1000 320"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id={`promoRed-${slide.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#7c050a" />
                      <stop offset="52%" stopColor="#a90e16" />
                      <stop offset="100%" stopColor="#85070d" />
                    </linearGradient>
                    <linearGradient
                      id={`promoGoldArc-${slide.id}`}
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#f8df8c" />
                      <stop offset="50%" stopColor="#d9a536" />
                      <stop offset="100%" stopColor="#f5d272" />
                    </linearGradient>
                  </defs>
                  {/* Golden outer sweeping curve */}
                  <path
                    d="M0 0 L612 0 C592 105, 560 215, 578 320 L0 320 Z"
                    fill={`url(#promoGoldArc-${slide.id})`}
                  />
                  {/* Crimson inner sweeping curve */}
                  <path
                    d="M0 0 L598 0 C578 105, 546 215, 564 320 L0 320 Z"
                    fill={`url(#promoRed-${slide.id})`}
                  />
                </svg>

                {/* Subtle top-left pine sprig & golden sparkles inside crimson area */}
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[58%] overflow-hidden"
                  aria-hidden="true"
                >
                  <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#ffd873]/12 blur-2xl" />
                  <Image
                    src="/img/natal/brilhos-dourados.webp"
                    alt=""
                    width={212}
                    height={205}
                    className="anim-sparkle absolute bottom-12 right-4 h-6 w-6 opacity-85 sm:bottom-14 sm:right-7 sm:h-8 sm:w-8"
                  />
                  <Image
                    src="/img/natal/brilhos-dourados.webp"
                    alt=""
                    width={212}
                    height={205}
                    className="anim-twinkle-slow absolute bottom-3 right-12 h-5 w-5 opacity-75 sm:h-6 sm:w-6"
                  />
                </div>

                {/* Left text & CTA */}
                <div className="relative z-20 flex h-full w-[58%] flex-col justify-between p-3.5 pr-4 sm:w-[57%] sm:p-6">
                  <div>
                    <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#f8d778] sm:text-xs">
                      <span>{slide.tag}</span>
                      <Image
                        src="/img/natal/arvore-natal.webp"
                        alt=""
                        width={179}
                        height={232}
                        aria-hidden="true"
                        className="inline-block h-3.5 w-auto sm:h-4"
                      />
                    </p>

                    <h2 className="mt-1.5 text-[13px] font-bold leading-snug text-white drop-shadow-xs sm:text-xl sm:leading-tight">
                      {slide.title}
                      {slide.showGiftIcon && (
                        <GiftBoxIllustration className="ml-1 inline-block h-4 w-4 -translate-y-0.5 sm:h-5 sm:w-5" />
                      )}
                    </h2>

                    <p className="mt-1 text-[11px] font-medium leading-tight text-[#ffe8d6]/90 sm:mt-1.5 sm:text-sm">
                      {slide.subtitle}
                    </p>
                  </div>

                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => handleAction(slide.actionTarget)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-linear-to-b from-[#fae496] via-[#e9bd4e] to-[#d69f2d] px-3.5 py-1.5 text-xs font-extrabold text-[#4f1200] shadow-[0_4px_14px_rgba(0,0,0,0.28)] ring-1 ring-[#fff7d1]/80 transition hover:brightness-105 active:scale-95 sm:px-5 sm:py-2 sm:text-sm"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Subtle desktop prev/next arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Promoção anterior"
            className="absolute left-1.5 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/30 text-white backdrop-blur-xs transition hover:bg-black/50 sm:grid"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Próxima promoção"
            className="absolute right-1.5 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/30 text-white backdrop-blur-xs transition hover:bg-black/50 sm:grid"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Pagination dots */}
      <div
        className="mt-2.5 flex items-center justify-center gap-1.5"
        role="tablist"
        aria-label="Selecionar promoção"
      >
        {PROMO_SLIDES.map((slide, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Ver promoção ${index + 1}`}
              onClick={() => setActiveIndex(index)}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                active
                  ? "w-4 bg-[#9e0c14]"
                  : "w-1.5 bg-[#d6c9bc] hover:bg-[#b59f8f]"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
