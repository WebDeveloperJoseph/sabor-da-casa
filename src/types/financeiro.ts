export type TipoLancamento = "entrada" | "despesa";
export type OrigemLancamento = "pedido" | "manual";

export type ItemLancamentoFinanceiroDTO = {
  id: number;
  pratoId: number | null;
  nome: string;
  tamanho: string | null;
  quantidade: number;
  valorUnitario: number;
};

export type ProdutoFinanceiroDTO = {
  id: number;
  nome: string;
  preco: number;
  tamanhos: Array<{ tamanho: string; preco: number }>;
};

export type LancamentoFinanceiroDTO = {
  id: number;
  tipo: TipoLancamento;
  origem: OrigemLancamento;
  descricao: string;
  categoria: string;
  valor: number;
  dataCompetencia: string;
  observacoes: string | null;
  pedidoId: number | null;
  itens: ItemLancamentoFinanceiroDTO[];
};

export type ResumoFinanceiro = {
  entradas: number;
  despesas: number;
  saldo: number;
  pedidos: number;
  ticketMedio: number;
  lancamentos: number;
};

export type PontoEvolucaoFinanceira = {
  data: string;
  entradas: number;
  despesas: number;
  saldo: number;
};

export type TotalPorCategoria = {
  categoria: string;
  valor: number;
};

export type FinanceiroResponse = {
  resumo: ResumoFinanceiro;
  lancamentos: LancamentoFinanceiroDTO[];
  evolucao: PontoEvolucaoFinanceira[];
  despesasPorCategoria: TotalPorCategoria[];
  categorias: string[];
  periodo: { inicio: string; fim: string };
  paginacao: {
    pagina: number;
    porPagina: number;
    total: number;
    totalPaginas: number;
  };
};
