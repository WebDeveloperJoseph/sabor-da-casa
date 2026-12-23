export type TipoLancamento = "entrada" | "despesa";
export type OrigemLancamento = "pedido" | "manual";

export type ItemLancamentoFinanceiroDTO = {
  id: number;
  pratoId: number | null;
  nome: string;
  tamanho: string | null;
  quantidade: number;
  valorUnitario: number;
  categoriaProduto?: string | null;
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

export type ResumoTamanhoVendido = {
  tamanho: string | null;
  label: string;
  quantidade: number;
  valorTotal: number;
};

export type ResumoCategoriaProdutoVendida = {
  categoria: string;
  quantidade: number;
  valorTotal: number;
};

export type ResumoProdutoVendido = {
  nome: string;
  tamanho: string | null;
  categoriaProduto: string;
  quantidade: number;
  valorTotal: number;
  lancamentos: number;
};

export type ResumoItensVendidos = {
  totalUnidades: number;
  valorTotalItens: number;
  totalTaxaEntrega: number;
  quantidadeTaxasEntrega: number;
  entradasSemItensQuantidade: number;
  entradasSemItensValor: number;
  porTamanho: ResumoTamanhoVendido[];
  porCategoriaProduto: ResumoCategoriaProdutoVendida[];
  porProduto: ResumoProdutoVendido[];
};

export type FinanceiroResponse = {
  resumo: ResumoFinanceiro;
  resumoItens: ResumoItensVendidos;
  lancamentos: LancamentoFinanceiroDTO[];
  evolucao: PontoEvolucaoFinanceira[];
  despesasPorCategoria: TotalPorCategoria[];
  categorias: string[];
  tamanhosDisponiveis: string[];
  categoriasProduto: string[];
  periodo: { inicio: string; fim: string };
  paginacao: {
    pagina: number;
    porPagina: number;
    total: number;
    totalPaginas: number;
  };
};
