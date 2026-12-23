import { calcularSubtotalItens, calcularTaxaEntrega } from "@/lib/pedidoTotais";
import type {
  PontoEvolucaoFinanceira,
  ResumoItensVendidos,
} from "@/types/financeiro";

type ValorNumerico = number | string | { toString(): string };

export type ItemPedidoOrigem = {
  pratoId: number;
  nomePrato: string;
  quantidade: number;
  precoUnit: ValorNumerico;
  subtotal: ValorNumerico;
  tamanho?: string | null;
  bordaNome?: string | null;
  observacoes?: string | null;
};

export type PedidoParaFinanceiro = {
  id: number;
  nomeCliente?: string | null;
  valorTotal: ValorNumerico;
  observacoes?: string | null;
  createdAt: Date;
  itens: ItemPedidoOrigem[];
};

export type ItemFinanceiroCriacao = {
  pratoId: number | null;
  nome: string;
  tamanho: string | null;
  quantidade: number;
  valorUnitario: number;
};

export type ItemFinanceiroParaAgregacao = {
  lancamentoId: number;
  pratoId: number | null;
  nome: string;
  tamanho: string | null;
  quantidade: number;
  valorUnitario: ValorNumerico;
  categoriaProduto?: string | null;
};

export type GrupoResumoFinanceiro = {
  dataCompetencia: Date;
  tipo: string;
  origem: string;
  _sum: {
    valor: ValorNumerico | null;
  };
  _count: {
    _all: number;
  };
};

const ORDEM_TAMANHOS: Record<string, number> = {
  P: 0,
  M: 1,
  G: 2,
  GG: 3,
  F: 4,
};

export function arredondarMoeda(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function normalizarTamanho(tamanho?: string | null): string | null {
  const limpo = tamanho?.trim().toUpperCase().slice(0, 10) ?? "";
  return limpo || null;
}

export function ehTaxaEntregaItem(item: {
  pratoId: number | null;
  nome: string;
}): boolean {
  return (
    item.pratoId === null && item.nome.trim().toLowerCase() === "taxa de entrega"
  );
}

export function extrairNomeItemPedido(
  item: Pick<ItemPedidoOrigem, "pratoId" | "nomePrato" | "observacoes">,
): string {
  const nomeOriginal = item.nomePrato.trim() || "Item do pedido";
  const ehPizzaMista =
    item.pratoId === 999 ||
    /pizza.*(2\s*sabores|mista|personalizada)/i.test(nomeOriginal);

  if (ehPizzaMista) {
    const match = (item.observacoes ?? "").match(/Sabores:\s*([^\r\n|]+)/i);
    const sabores = match?.[1]?.trim() ?? "";
    if (sabores) {
      if (sabores.includes("+") || sabores.includes("/")) {
        return `Pizza 2 sabores: ${sabores}`.slice(0, 200);
      }
      return sabores.slice(0, 200);
    }
  }

  return nomeOriginal.slice(0, 200);
}

export function montarItensFinanceirosDoPedido(
  pedido: Pick<PedidoParaFinanceiro, "valorTotal" | "itens">,
): ItemFinanceiroCriacao[] {
  const itensFinanceiros: ItemFinanceiroCriacao[] = pedido.itens.map((item) => {
    const quantidade = Math.max(1, Math.trunc(Number(item.quantidade) || 1));
    const precoUnitNumerico = Number(item.precoUnit);
    const subtotalNumerico = Number(item.subtotal);
    const valorUnitario = arredondarMoeda(
      precoUnitNumerico > 0
        ? precoUnitNumerico
        : subtotalNumerico > 0
          ? subtotalNumerico / quantidade
          : 0,
    );

    return {
      pratoId: item.pratoId,
      nome: extrairNomeItemPedido(item),
      tamanho: normalizarTamanho(item.tamanho),
      quantidade,
      valorUnitario,
    };
  });

  const subtotalItens = calcularSubtotalItens(pedido.itens);
  const taxaEntrega = arredondarMoeda(
    calcularTaxaEntrega(pedido.valorTotal, subtotalItens),
  );

  if (taxaEntrega >= 0.01) {
    itensFinanceiros.push({
      pratoId: null,
      nome: "Taxa de entrega",
      tamanho: null,
      quantidade: 1,
      valorUnitario: taxaEntrega,
    });
  }

  return itensFinanceiros;
}

export function formatarDescricaoPedido(
  pedido: Pick<PedidoParaFinanceiro, "id" | "nomeCliente">,
): string {
  const cliente = pedido.nomeCliente?.trim();
  if (cliente) {
    return `Pedido #${pedido.id} - ${cliente}`.slice(0, 200);
  }
  return `Pedido #${pedido.id}`;
}

export function formatarObservacoesPedido(
  pedido: Pick<PedidoParaFinanceiro, "observacoes" | "itens">,
): string | null {
  const partes: string[] = [];

  const bordas = pedido.itens
    .map((item) => {
      const borda = item.bordaNome?.trim();
      if (!borda) return null;
      const nome = extrairNomeItemPedido(item);
      const tamanho = normalizarTamanho(item.tamanho);
      return `${nome}${tamanho ? ` (${tamanho})` : ""}: ${borda}`;
    })
    .filter((linha): linha is string => linha !== null);

  if (bordas.length > 0) {
    partes.push(`Bordas: ${bordas.join(", ")}`);
  }

  const observacaoPedido = pedido.observacoes?.trim();
  if (observacaoPedido) {
    partes.push(observacaoPedido);
  }

  return partes.length > 0 ? partes.join(" | ") : null;
}

export function ordenarTamanho(a: string | null, b: string | null): number {
  const normA = normalizarTamanho(a);
  const normB = normalizarTamanho(b);

  if (!normA && !normB) return 0;
  if (!normA) return 1;
  if (!normB) return -1;

  const pesoA = ORDEM_TAMANHOS[normA];
  const pesoB = ORDEM_TAMANHOS[normB];

  if (pesoA !== undefined && pesoB !== undefined) return pesoA - pesoB;
  if (pesoA !== undefined) return -1;
  if (pesoB !== undefined) return 1;

  return normA.localeCompare(normB, "pt-BR");
}

export function agregarItensVendidos(
  itens: ItemFinanceiroParaAgregacao[],
): ResumoItensVendidos {
  let totalUnidades = 0;
  let valorTotalItensCentavos = 0;
  let totalTaxaEntregaCentavos = 0;
  let quantidadeTaxasEntrega = 0;

  const mapaTamanhos = new Map<
    string,
    { tamanho: string | null; label: string; quantidade: number; valorCentavos: number }
  >();
  const mapaCategorias = new Map<
    string,
    { categoria: string; quantidade: number; valorCentavos: number }
  >();
  const mapaProdutos = new Map<
    string,
    {
      nome: string;
      tamanho: string | null;
      categoriaProduto: string;
      quantidade: number;
      valorCentavos: number;
      lancamentos: Set<number>;
    }
  >();

  for (const item of itens) {
    const quantidade = Math.max(0, Math.trunc(Number(item.quantidade) || 0));
    const valorUnitario = Number(item.valorUnitario);
    const valorUnitarioCentavos = Number.isFinite(valorUnitario)
      ? Math.round(valorUnitario * 100)
      : 0;
    const valorLinhaCentavos = valorUnitarioCentavos * quantidade;

    if (ehTaxaEntregaItem(item)) {
      totalTaxaEntregaCentavos += valorLinhaCentavos;
      quantidadeTaxasEntrega += quantidade;
      continue;
    }

    totalUnidades += quantidade;
    valorTotalItensCentavos += valorLinhaCentavos;

    const tamanhoNorm = normalizarTamanho(item.tamanho);
    const chaveTamanho = tamanhoNorm ?? "__SEM_TAMANHO__";
    const registroTamanho = mapaTamanhos.get(chaveTamanho) ?? {
      tamanho: tamanhoNorm,
      label: tamanhoNorm ?? "Sem tamanho",
      quantidade: 0,
      valorCentavos: 0,
    };
    registroTamanho.quantidade += quantidade;
    registroTamanho.valorCentavos += valorLinhaCentavos;
    mapaTamanhos.set(chaveTamanho, registroTamanho);

    const categoriaProduto = item.categoriaProduto?.trim() || "Avulso / Outros";
    const registroCategoria = mapaCategorias.get(categoriaProduto) ?? {
      categoria: categoriaProduto,
      quantidade: 0,
      valorCentavos: 0,
    };
    registroCategoria.quantidade += quantidade;
    registroCategoria.valorCentavos += valorLinhaCentavos;
    mapaCategorias.set(categoriaProduto, registroCategoria);

    const nomeLimpo = item.nome.trim() || "Item do pedido";
    const chaveProduto = `${nomeLimpo.toLowerCase()}||${tamanhoNorm ?? ""}||${categoriaProduto.toLowerCase()}`;
    const registroProduto = mapaProdutos.get(chaveProduto) ?? {
      nome: nomeLimpo,
      tamanho: tamanhoNorm,
      categoriaProduto,
      quantidade: 0,
      valorCentavos: 0,
      lancamentos: new Set<number>(),
    };
    registroProduto.quantidade += quantidade;
    registroProduto.valorCentavos += valorLinhaCentavos;
    registroProduto.lancamentos.add(item.lancamentoId);
    mapaProdutos.set(chaveProduto, registroProduto);
  }

  const porTamanho = [...mapaTamanhos.values()]
    .sort((a, b) => ordenarTamanho(a.tamanho, b.tamanho))
    .map((grupo) => ({
      tamanho: grupo.tamanho,
      label: grupo.label,
      quantidade: grupo.quantidade,
      valorTotal: grupo.valorCentavos / 100,
    }));

  const porCategoriaProduto = [...mapaCategorias.values()]
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        b.valorCentavos - a.valorCentavos ||
        a.categoria.localeCompare(b.categoria, "pt-BR"),
    )
    .map((grupo) => ({
      categoria: grupo.categoria,
      quantidade: grupo.quantidade,
      valorTotal: grupo.valorCentavos / 100,
    }));

  const porProduto = [...mapaProdutos.values()]
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        b.valorCentavos - a.valorCentavos ||
        a.nome.localeCompare(b.nome, "pt-BR"),
    )
    .map((grupo) => ({
      nome: grupo.nome,
      tamanho: grupo.tamanho,
      categoriaProduto: grupo.categoriaProduto,
      quantidade: grupo.quantidade,
      valorTotal: grupo.valorCentavos / 100,
      lancamentos: grupo.lancamentos.size,
    }));

  return {
    totalUnidades,
    valorTotalItens: valorTotalItensCentavos / 100,
    totalTaxaEntrega: totalTaxaEntregaCentavos / 100,
    quantidadeTaxasEntrega,
    entradasSemItensQuantidade: 0,
    entradasSemItensValor: 0,
    porTamanho,
    porCategoriaProduto,
    porProduto,
  };
}

export function calcularResumoEEvolucao(grupos: GrupoResumoFinanceiro[]): {
  resumo: {
    entradas: number;
    despesas: number;
    saldo: number;
    pedidos: number;
    ticketMedio: number;
    lancamentos: number;
  };
  evolucao: PontoEvolucaoFinanceira[];
} {
  let entradasCentavos = 0;
  let despesasCentavos = 0;
  let pedidos = 0;
  let valorPedidosCentavos = 0;
  let lancamentos = 0;

  const porDia = new Map<
    string,
    { entradasCentavos: number; despesasCentavos: number }
  >();

  for (const grupo of grupos) {
    const valorNumerico = Number(grupo._sum.valor ?? 0);
    const valorCentavos = Number.isFinite(valorNumerico)
      ? Math.round(valorNumerico * 100)
      : 0;
    const quantidade = grupo._count._all;
    const data = grupo.dataCompetencia.toISOString().slice(0, 10);
    const dia = porDia.get(data) ?? {
      entradasCentavos: 0,
      despesasCentavos: 0,
    };

    lancamentos += quantidade;

    if (grupo.origem === "pedido") {
      pedidos += quantidade;
    }

    if (grupo.tipo === "entrada") {
      entradasCentavos += valorCentavos;
      dia.entradasCentavos += valorCentavos;
      if (grupo.origem === "pedido") {
        valorPedidosCentavos += valorCentavos;
      }
    } else if (grupo.tipo === "despesa") {
      despesasCentavos += valorCentavos;
      dia.despesasCentavos += valorCentavos;
    }

    porDia.set(data, dia);
  }

  const entradas = entradasCentavos / 100;
  const despesas = despesasCentavos / 100;
  const valorPedidos = valorPedidosCentavos / 100;

  const evolucao = [...porDia.entries()]
    .sort(([dataA], [dataB]) => dataA.localeCompare(dataB))
    .map(([data, valores]) => ({
      data,
      entradas: valores.entradasCentavos / 100,
      despesas: valores.despesasCentavos / 100,
      saldo: (valores.entradasCentavos - valores.despesasCentavos) / 100,
    }));

  return {
    resumo: {
      entradas,
      despesas,
      saldo: (entradasCentavos - despesasCentavos) / 100,
      pedidos,
      ticketMedio: pedidos > 0 ? valorPedidos / pedidos : 0,
      lancamentos,
    },
    evolucao,
  };
}
