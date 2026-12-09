"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Image from "next/image";

import { useFavoritosCardapio } from "../hooks/use-favoritos-cardapio";
import type {
  CardapioFiltrosProps,
  TipoFiltroCardapio,
} from "../types/cardapio.type";
import { filtrarCategoriasCardapio } from "../utils/filtrar-categorias-cardapio";
import { BuscaCardapio } from "./cardapio/BuscaCardapio";
import { ConteudoCardapio } from "./cardapio/ConteudoCardapio";
import {
  FILTROS_CARDAPIO,
  FiltrosCardapio,
} from "./cardapio/FiltrosCardapio";

export function CardapioFiltros({
  categorias,
  bordasExtras,
}: CardapioFiltrosProps) {
  const [busca, setBusca] = useState("");
  const buscaAdiada = useDeferredValue(busca);
  const [filtro, setFiltro] = useState<TipoFiltroCardapio>("todos");
  const { favoritosIds, toggleFavorito } = useFavoritosCardapio();

  const categoriasFiltradas = useMemo(
    () =>
      filtrarCategoriasCardapio({
        categorias,
        busca: buscaAdiada,
        tipoSelecionado: filtro,
        favoritosIds,
      }),
    [categorias, buscaAdiada, filtro, favoritosIds],
  );

  const titulo =
    filtro === "todos"
      ? "Especiais de Natal & Tradicionais"
      : (FILTROS_CARDAPIO.find(({ key }) => key === filtro)?.label ??
        "Cardápio");

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-20 -mx-3 border-b border-[#ede3d7] bg-[#faf6f0]/95 px-3 pb-3 pt-2.5 backdrop-blur-md sm:-mx-5 sm:px-5 md:static md:border-b-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        <BuscaCardapio
          busca={busca}
          pesquisando={busca !== buscaAdiada}
          onBuscaChange={setBusca}
        />
        <FiltrosCardapio selecionado={filtro} onSelecionar={setFiltro} />
      </div>

      <div className="pb-10 pt-1">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-lg font-extrabold tracking-tight text-[#1f1211] sm:text-2xl">
            <span>{titulo}</span>
            <Image
              src="/img/natal/brilhos-dourados.webp"
              alt=""
              width={212}
              height={205}
              aria-hidden="true"
              className="h-5 w-auto shrink-0 sm:h-6"
            />
          </h2>
          {filtro !== "todos" && (
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className="cursor-pointer text-xs font-extrabold text-[#b50e16] hover:underline sm:text-sm"
            >
              Ver todas
            </button>
          )}
        </div>

        <div className="anim-fade-up space-y-7">
          <ConteudoCardapio
            categorias={categoriasFiltradas}
            bordasExtras={bordasExtras}
            filtro={filtro}
            favoritosIds={favoritosIds}
            onToggleFavorito={toggleFavorito}
          />
        </div>
      </div>
    </div>
  );
}
