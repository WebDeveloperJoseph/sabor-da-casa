"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight, Pizza } from "lucide-react";
import { MonteSuaPizzaDialog } from "./MonteSuaPizzaDialog";
import {
  PizzaSliceIcon,
  SnowCapBottom,
  SnowCapTop,
} from "./FestiveDecorations";

type PratoTamanho = {
  id: number;
  pratoId: number;
  tamanho: string;
  preco: number;
};

type Prato = {
  id: number;
  nome: string;
  preco: number;
  descricao?: string | null;
  imagem?: string | null;
  tamanhos: PratoTamanho[];
};

type Props = {
  pizzas: Prato[];
  bordasExtras: Array<{ id: number; nome: string; preco: number }>;
  bebidas: Array<{
    id: number;
    nome: string;
    preco: number;
    imagem?: string | null;
  }>;
};

export function MonteSuaPizzaButton({ pizzas, bordasExtras, bebidas }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="relative w-full max-w-3xl pb-1.5 pt-2.5">
        {/* Fluffy white snowdrift cap on top-left corner */}
        <SnowCapTop className="pointer-events-none absolute -left-0.5 top-1 z-20 h-auto w-28 drop-shadow-[0_2px_4px_rgba(110,60,0,0.14)] sm:w-36" />

        {/* Fluffy white snowdrift cap on bottom-right corner */}
        <SnowCapBottom className="pointer-events-none absolute -right-0.5 bottom-0 z-20 h-auto w-24 drop-shadow-[0_2px_4px_rgba(110,60,0,0.14)] sm:w-32" />

        {/* Floating crimson "Boas Festas" ribbon pill */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-0 z-30 inline-flex items-center gap-1 rounded-full bg-linear-to-r from-[#9e0c14] via-[#c4171f] to-[#9e0c14] px-3 py-0.5 text-[10px] font-bold tracking-wide text-[#fff7df] shadow-[0_4px_10px_rgba(127,10,15,0.3)] ring-1 ring-[#ffd873]/45 sm:right-5 sm:text-xs"
        >
          <span>Boas Festas</span>
          <Image
            src="/img/natal/arvore-natal.webp"
            alt=""
            width={179}
            height={232}
            className="h-3.5 w-auto"
          />
          <Image
            src="/img/natal/brilhos-dourados.webp"
            alt=""
            width={212}
            height={205}
            className="h-3.5 w-auto"
          />
        </span>

        <button
          type="button"
          data-testid="monte-sua-pizza"
          aria-label="Abrir montagem de pizza personalizada"
          onClick={() => setOpen(true)}
          className="group relative flex w-full cursor-pointer items-center gap-3.5 overflow-hidden rounded-2xl border border-[#eab93d] bg-linear-to-r from-[#ffe26a] via-[#f7cf52] to-[#ebbf3e] px-3.5 py-3.5 text-left text-[#2b1212] shadow-[0_8px_22px_rgba(146,84,0,0.16)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(146,84,0,0.24)] active:scale-[0.99] sm:gap-4 sm:px-5 sm:py-4"
        >
          {/* Real cleaned snowflakes scattered on the right half */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <Image
              src="/img/natal/floco-neve.webp"
              alt=""
              width={148}
              height={169}
              className="absolute right-28 -top-2 h-11 w-auto opacity-30"
            />
            <Image
              src="/img/natal/floco-neve.webp"
              alt=""
              width={148}
              height={169}
              className="absolute bottom-0 right-10 h-14 w-auto opacity-35"
            />
            <Image
              src="/img/natal/floco-neve.webp"
              alt=""
              width={148}
              height={169}
              className="absolute bottom-1 right-44 h-7 w-auto opacity-25"
            />
          </div>

          <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-[#d91a22] to-[#a80b13] text-white shadow-md transition group-hover:scale-105 sm:h-12 sm:w-12">
            <Pizza className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.9} />
          </span>

          <span className="relative z-10 min-w-0 flex-1 leading-tight">
            <span className="inline-flex flex-wrap items-center gap-1 text-[15px] font-extrabold text-[#2a120a] sm:text-lg">
              <span>Monte sua Pizza de Natal</span>
              <PizzaSliceIcon className="h-5 w-5 shrink-0" />
              <Image
                src="/img/natal/brilhos-dourados.webp"
                alt=""
                width={212}
                height={205}
                aria-hidden="true"
                className="h-4 w-auto opacity-85"
              />
            </span>
            <span className="mt-0.5 block text-xs font-semibold leading-4 text-[#6d3408] sm:text-sm">
              P/M/G com bordas especiais festivas
            </span>
          </span>

          <ChevronRight className="relative z-10 h-5 w-5 shrink-0 text-[#5c2505] transition group-hover:translate-x-0.5 sm:h-6 sm:w-6" />
        </button>
      </div>

      <MonteSuaPizzaDialog
        open={open}
        onOpenChange={setOpen}
        pizzas={pizzas}
        bordasExtras={bordasExtras}
        bebidas={bebidas}
      />
    </>
  );
}
