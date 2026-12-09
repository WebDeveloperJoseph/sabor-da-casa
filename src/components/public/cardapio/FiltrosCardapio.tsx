"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { TipoFiltroCardapio } from "../../types/cardapio.type";
import {
  CakeSliceIcon,
  GlossyHeartIcon,
  PizzaSliceIcon,
  SodaCupIcon,
} from "../FestiveDecorations";

export const FILTROS_CARDAPIO: ReadonlyArray<{
  key: TipoFiltroCardapio;
  label: string;
  destaqueNatal?: boolean;
}> = [
  {
    key: "todos",
    label: "Combos Natalinos",
    destaqueNatal: true,
  },
  { key: "pizzas", label: "Pizzas" },
  { key: "favoritos", label: "Favoritos" },
  { key: "sobremesas", label: "Sobremesas" },
  { key: "bebidas", label: "Bebidas" },
];

const DELAYS_ANIMACAO = [
  "anim-d-90",
  "anim-d-135",
  "anim-d-180",
  "anim-d-225",
  "anim-d-270",
] as const;

function FiltroIcone({ filtroKey }: { filtroKey: TipoFiltroCardapio }) {
  switch (filtroKey) {
    case "todos":
      return (
        <Image
          src="/img/natal/arvore-natal.webp"
          alt=""
          width={179}
          height={232}
          aria-hidden="true"
          className="h-4 w-auto shrink-0 sm:h-5"
        />
      );
    case "pizzas":
      return <PizzaSliceIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />;
    case "favoritos":
      return <GlossyHeartIcon className="h-4 w-4 shrink-0 sm:h-4.5 sm:w-4.5" />;
    case "sobremesas":
      return <CakeSliceIcon className="h-4.5 w-4.5 shrink-0 sm:h-5 sm:w-5" />;
    case "bebidas":
      return <SodaCupIcon className="h-4.5 w-4.5 shrink-0 sm:h-5 sm:w-5" />;
    default:
      return null;
  }
}

type FiltrosCardapioProps = {
  selecionado: TipoFiltroCardapio;
  onSelecionar: (filtro: TipoFiltroCardapio) => void;
};

export function FiltrosCardapio({
  selecionado,
  onSelecionar,
}: FiltrosCardapioProps) {
  const [slideClass, setSlideClass] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const filtroRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = FILTROS_CARDAPIO.findIndex(
    ({ key }) => key === selecionado,
  );

  const centralizarFiltro = useCallback((index: number) => {
    const container = containerRef.current;
    const target = filtroRefs.current[index];
    if (!container || !target) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const left =
      container.scrollLeft +
      targetRect.left -
      containerRect.left -
      (containerRect.width - targetRect.width) / 2;

    container.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (activeIndex >= 0) centralizarFiltro(activeIndex);
  }, [activeIndex, centralizarFiltro]);

  function selecionarFiltro(filtro: TipoFiltroCardapio, index: number) {
    if (filtro === selecionado) return;

    setSlideClass("");
    window.requestAnimationFrame(() => {
      setSlideClass(
        index > activeIndex
          ? "anim-filter-slide-left"
          : "anim-filter-slide-right",
      );
    });
    onSelecionar(filtro);
  }

  return (
    <div className="anim-fade-up anim-d-150 mt-2.5">
      <div
        ref={containerRef}
        className={`no-scrollbar relative flex gap-2 overflow-x-auto px-1 pb-2.5 pt-2.5 sm:justify-center sm:gap-2.5 ${slideClass}`}
        onAnimationEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            event.animationName.includes("filter-slide")
          ) {
            setSlideClass("");
          }
        }}
        aria-label="Filtros do cardápio"
      >
        {FILTROS_CARDAPIO.map(({ key, label, destaqueNatal }, index) => {
          const ativo = selecionado === key;

          return (
            <button
              key={key}
              ref={(element) => {
                filtroRefs.current[index] = element;
              }}
              type="button"
              onClick={() => selecionarFiltro(key, index)}
              aria-pressed={ativo}
              className={`anim-fade-up ${DELAYS_ANIMACAO[index] ?? "anim-d-180"} relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition duration-200 active:scale-[0.97] sm:h-11 sm:px-4 sm:text-sm ${
                ativo
                  ? "border-[#9e0c14] bg-linear-to-b from-[#b5111a] to-[#8f0a11] text-white shadow-[0_6px_14px_rgba(143,10,17,0.28)]"
                  : "border-[#e7ddd2] bg-white text-[#2e1917] shadow-[0_2px_6px_rgba(68,35,20,0.05)] hover:border-[#c9161e] hover:text-[#9e0c14]"
              }`}
            >
              <FiltroIcone filtroKey={key} />
              <span>{label}</span>

              {destaqueNatal && (
                <Image
                  src="/img/natal/estrela-dourada.webp"
                  alt=""
                  width={212}
                  height={204}
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2.5 -top-2.5 h-6 w-6 select-none drop-shadow-xs"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Subtle divider rail with active accent bar */}
      <div className="relative mx-1 h-[2px] overflow-hidden rounded-full bg-[#e9dfd3]">
        <span
          className={`absolute top-0 h-[2px] w-1/5 rounded-full bg-[#8f796d] transition-transform duration-250 underline-pos-${Math.max(0, activeIndex)}`}
        />
      </div>
    </div>
  );
}
