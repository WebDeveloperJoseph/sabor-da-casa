import { PratoCard } from "../PratoCard";

import type {
  BordaExtraOption,
  CategoriaCardapio,
  TipoFiltroCardapio,
} from "../../types/cardapio.type";

type ConteudoCardapioProps = {
  categorias: CategoriaCardapio[];
  bordasExtras: BordaExtraOption[];
  filtro: TipoFiltroCardapio;
  favoritosIds: number[];
  onToggleFavorito: (pratoId: number) => void;
};

export function ConteudoCardapio({
  categorias,
  bordasExtras,
  filtro,
  favoritosIds,
  onToggleFavorito,
}: ConteudoCardapioProps) {
  if (categorias.length === 0) {
    return (
      <div className="rounded-2xl border border-[#eadfd3] bg-white px-4 py-10 text-center shadow-sm">
        <p className="font-semibold text-[#9a0007]">
          Nenhum item encontrado para os filtros selecionados.
        </p>
        <p className="mt-2 text-sm text-[#6f6461]">
          Tente limpar a busca ou escolher outra categoria.
        </p>
      </div>
    );
  }

  const favoritos = new Set(favoritosIds);
  let runningCardIndex = 0;

  return categorias.map((categoria, categoriaIndex) => (
    <section
      key={categoria.id}
      id={`categoria-${categoria.id}`}
      className="scroll-mt-40"
    >
      {filtro === "todos" && categoriaIndex > 0 && (
        <h3 className="mb-3 flex items-center gap-2 text-lg font-black text-[#2a1514] sm:text-xl">
          <span>{categoria.nome}</span>
        </h3>
      )}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
        {categoria.pratos.map((prato, index) => {
          const currentCardIndex = runningCardIndex++;
          return (
            <PratoCard
              key={prato.id}
              prato={prato}
              categoria={categoria}
              bordasExtras={bordasExtras}
              animationDelay={Math.min(index * 45, 240)}
              cardIndex={currentCardIndex}
              isFavorite={favoritos.has(prato.id)}
              onToggleFavorite={onToggleFavorito}
            />
          );
        })}
      </div>
    </section>
  ));
}
