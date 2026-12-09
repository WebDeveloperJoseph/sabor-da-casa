import { Search, X } from "lucide-react";
import { SearchSnowflakeIcon } from "../FestiveDecorations";

type BuscaCardapioProps = {
  busca: string;
  pesquisando?: boolean;
  onBuscaChange: (busca: string) => void;
};

export function BuscaCardapio({
  busca,
  pesquisando = false,
  onBuscaChange,
}: BuscaCardapioProps) {
  return (
    <div className="anim-fade-up anim-d-90 relative mx-auto max-w-3xl">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7d75] sm:left-5 sm:h-5 sm:w-5"
        strokeWidth={1.9}
      />
      <input
        type="search"
        value={busca}
        onChange={(event) => onBuscaChange(event.target.value)}
        placeholder="Buscar pizzas, sabores, combos de Natal..."
        aria-label="Buscar no cardápio"
        aria-describedby="busca-cardapio-ajuda"
        autoComplete="off"
        className="h-12 w-full rounded-full border border-[#e4dbd0] bg-white pl-11 pr-11 text-sm text-[#231313] shadow-[0_4px_14px_rgba(68,35,20,0.06)] outline-none transition placeholder:text-[#9a8e86] focus:border-[#b50e16] focus:ring-2 focus:ring-[#ffd873]/50 sm:h-13 sm:pl-14 sm:pr-12 sm:text-base"
      />
      <span id="busca-cardapio-ajuda" className="sr-only">
        A busca aceita nomes incompletos e pequenos erros de digitação.
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {pesquisando ? "Atualizando resultados" : "Resultados atualizados"}
      </span>
      {busca ? (
        <button
          type="button"
          onClick={() => onBuscaChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2 text-[#7b706c] hover:bg-[#fff0f0] hover:text-[#b50e16]"
          aria-label="Limpar busca"
        >
          <X className="h-4 w-4" />
        </button>
      ) : (
        <SearchSnowflakeIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#b8d7ef]" />
      )}
    </div>
  );
}
