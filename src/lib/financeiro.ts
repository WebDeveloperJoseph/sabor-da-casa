import type { Prisma } from "@prisma/client";

import {
  formatarDescricaoPedido,
  formatarObservacoesPedido,
  montarItensFinanceirosDoPedido,
  normalizarTamanho,
  ordenarTamanho,
  type PedidoParaFinanceiro,
} from "@/lib/financeiro-pedido-itens";
import { prisma } from "@/lib/prisma";

const SINCRONIZACAO_COOLDOWN_MS = 15_000;
const METADADOS_CACHE_TTL_MS = 60_000;

type MetadadosFinanceiro = {
  categorias: string[];
  tamanhosDisponiveis: string[];
  categoriasProduto: string[];
  categoriaPorPratoId: Map<number, string>;
};

let ultimaSincronizacaoEm = 0;
let sincronizacaoEmAndamento: Promise<void> | null = null;
let cacheMetadados: { dados: MetadadosFinanceiro; expiraEm: number } | null =
  null;

export function invalidarCacheFinanceiro() {
  cacheMetadados = null;
}

export async function obterMetadadosFinanceiro(opcoes?: {
  forcar?: boolean;
}): Promise<MetadadosFinanceiro> {
  const agora = Date.now();
  if (!opcoes?.forcar && cacheMetadados && cacheMetadados.expiraEm > agora) {
    return cacheMetadados.dados;
  }

  const [
    categoriasRegistradas,
    tamanhosRegistrados,
    categoriasCardapio,
    pratosComCategoria,
  ] = await Promise.all([
    prisma.lancamentoFinanceiro.findMany({
      distinct: ["categoria"],
      select: { categoria: true },
      orderBy: { categoria: "asc" },
    }),
    prisma.lancamentoFinanceiroItem.findMany({
      distinct: ["tamanho"],
      where: { tamanho: { not: null } },
      select: { tamanho: true },
    }),
    prisma.categoria.findMany({
      select: { nome: true },
      orderBy: { nome: "asc" },
    }),
    prisma.prato.findMany({
      select: {
        id: true,
        categoria: { select: { nome: true } },
      },
    }),
  ]);

  const dados: MetadadosFinanceiro = {
    categorias: categoriasRegistradas.map((item) => item.categoria),
    tamanhosDisponiveis: [
      ...new Set(
        tamanhosRegistrados
          .map((registro) => normalizarTamanho(registro.tamanho))
          .filter((valor): valor is string => valor !== null),
      ),
    ].sort((a, b) => ordenarTamanho(a, b)),
    categoriasProduto: categoriasCardapio.map((registro) => registro.nome),
    categoriaPorPratoId: new Map(
      pratosComCategoria.map((prato) => [prato.id, prato.categoria.nome]),
    ),
  };

  cacheMetadados = { dados, expiraEm: agora + METADADOS_CACHE_TTL_MS };
  return dados;
}

function dataCompetenciaDoPedido(data: Date) {
  const dataLocal = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(data);
  return dataUtc(dataLocal);
}

export async function sincronizarPedidos(opcoes?: { forcar?: boolean }) {
  if (sincronizacaoEmAndamento) {
    await sincronizacaoEmAndamento;
    return;
  }

  const agora = Date.now();
  if (!opcoes?.forcar && agora - ultimaSincronizacaoEm < SINCRONIZACAO_COOLDOWN_MS) {
    return;
  }

  const executar = async () => {
    // Um pedido cancelado não representa receita, mesmo que tenha sido
    // contabilizado antes da mudança de status.
    const [canceladosRemovidos, pedidosSemLancamento] = await Promise.all([
      prisma.lancamentoFinanceiro.deleteMany({
        where: {
          origem: "pedido",
          pedido: { is: { status: "cancelado" } },
        },
      }),
      prisma.pedido.findMany({
        where: {
          status: { not: "cancelado" },
          lancamentoFinanceiro: null,
        },
        select: {
          id: true,
          nomeCliente: true,
          valorTotal: true,
          observacoes: true,
          createdAt: true,
          itens: {
            select: {
              pratoId: true,
              nomePrato: true,
              quantidade: true,
              precoUnit: true,
              subtotal: true,
              tamanho: true,
              bordaNome: true,
              observacoes: true,
            },
          },
        },
      }),
    ]);

    if (pedidosSemLancamento.length > 0) {
      await prisma.lancamentoFinanceiro.createMany({
        data: pedidosSemLancamento.map((pedido) => ({
          tipo: "entrada",
          origem: "pedido",
          descricao: formatarDescricaoPedido(pedido),
          categoria: "Vendas",
          valor: pedido.valorTotal,
          dataCompetencia: dataCompetenciaDoPedido(pedido.createdAt),
          observacoes: formatarObservacoesPedido(pedido),
          pedidoId: pedido.id,
        })),
        skipDuplicates: true,
      });
    }

    // Checagem leve antes de abrir transação + advisory lock para backfill.
    const pendenteBackfill = await prisma.lancamentoFinanceiro.findFirst({
      where: {
        origem: "pedido",
        pedidoId: { not: null },
        itens: { none: {} },
        pedido: { is: { itens: { some: {} } } },
      },
      select: { id: true },
    });

    if (pendenteBackfill) {
      // pg_advisory_xact_lock evita corrida entre requisições simultâneas e funciona
      // com PgBouncer em transaction pooling.
      await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(74829103)`;
        const lancamentosSemItens = await tx.lancamentoFinanceiro.findMany({
          where: {
            origem: "pedido",
            pedidoId: { not: null },
            itens: { none: {} },
            pedido: { is: { itens: { some: {} } } },
          },
          select: {
            id: true,
            pedido: {
              select: {
                id: true,
                nomeCliente: true,
                valorTotal: true,
                observacoes: true,
                createdAt: true,
                itens: {
                  select: {
                    pratoId: true,
                    nomePrato: true,
                    quantidade: true,
                    precoUnit: true,
                    subtotal: true,
                    tamanho: true,
                    bordaNome: true,
                    observacoes: true,
                  },
                },
              },
            },
          },
        });

        if (lancamentosSemItens.length === 0) return;

        const itensParaInserir = lancamentosSemItens.flatMap((lancamento) => {
          if (!lancamento.pedido) return [];
          return montarItensFinanceirosDoPedido(lancamento.pedido).map((item) => ({
            lancamentoId: lancamento.id,
            ...item,
          }));
        });

        if (itensParaInserir.length > 0) {
          await tx.lancamentoFinanceiroItem.createMany({
            data: itensParaInserir,
          });
        }
      });
      invalidarCacheFinanceiro();
    } else if (canceladosRemovidos.count > 0 || pedidosSemLancamento.length > 0) {
      invalidarCacheFinanceiro();
    }

    ultimaSincronizacaoEm = Date.now();
  };

  sincronizacaoEmAndamento = executar();
  try {
    await sincronizacaoEmAndamento;
  } finally {
    sincronizacaoEmAndamento = null;
  }
}

export async function registrarReceitaDoPedido(
  tx: Prisma.TransactionClient,
  pedido: Omit<PedidoParaFinanceiro, "valorTotal"> & {
    valorTotal: Prisma.Decimal | number | string;
  },
) {
  const itensFinanceiros = montarItensFinanceirosDoPedido(pedido);
  const descricao = formatarDescricaoPedido(pedido);
  const observacoes = formatarObservacoesPedido(pedido);
  const dataCompetencia = dataCompetenciaDoPedido(pedido.createdAt);

  await tx.lancamentoFinanceiro.upsert({
    where: { pedidoId: pedido.id },
    create: {
      tipo: "entrada",
      origem: "pedido",
      descricao,
      categoria: "Vendas",
      valor: pedido.valorTotal,
      dataCompetencia,
      observacoes,
      pedidoId: pedido.id,
      ...(itensFinanceiros.length > 0
        ? { itens: { create: itensFinanceiros } }
        : {}),
    },
    update: {
      valor: pedido.valorTotal,
      descricao,
      observacoes,
      dataCompetencia,
      itens: {
        deleteMany: {},
        ...(itensFinanceiros.length > 0 ? { create: itensFinanceiros } : {}),
      },
    },
  });
}

export async function removerReceitaDoPedido(
  tx: Prisma.TransactionClient,
  pedidoId: number,
) {
  await tx.lancamentoFinanceiro.deleteMany({
    where: { pedidoId, origem: "pedido" },
  });
}

export function dataUtc(data: string): Date {
  return new Date(`${data}T00:00:00.000Z`);
}

export function adicionarDias(data: Date, dias: number): Date {
  const resultado = new Date(data);
  resultado.setUTCDate(resultado.getUTCDate() + dias);
  return resultado;
}

export function formatarDataIso(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function serializarLancamento(
  item: {
    id: number;
    tipo: string;
    origem: string;
    descricao: string;
    categoria: string;
    valor: { toString(): string } | number;
    dataCompetencia: Date;
    observacoes: string | null;
    pedidoId: number | null;
    itens?: Array<{
      id: number;
      pratoId: number | null;
      nome: string;
      tamanho: string | null;
      quantidade: number;
      valorUnitario: { toString(): string } | number;
      prato?: { categoria?: { nome: string } | null } | null;
    }>;
  },
  categoriaPorPratoId?: Map<number, string>,
) {
  return {
    id: item.id,
    tipo: item.tipo,
    origem: item.origem,
    descricao: item.descricao,
    categoria: item.categoria,
    valor: Number(item.valor),
    dataCompetencia: formatarDataIso(item.dataCompetencia),
    observacoes: item.observacoes,
    pedidoId: item.pedidoId,
    itens: (item.itens ?? []).map((linha) => ({
      id: linha.id,
      pratoId: linha.pratoId,
      nome: linha.nome,
      tamanho: linha.tamanho,
      quantidade: linha.quantidade,
      valorUnitario: Number(linha.valorUnitario),
      categoriaProduto:
        linha.prato?.categoria?.nome ??
        (linha.pratoId != null
          ? (categoriaPorPratoId?.get(linha.pratoId) ?? null)
          : null),
    })),
  };
}

export function parseValorLancamento(valor: unknown) {
  if (typeof valor === "number") {
    return Number.isFinite(valor) ? valor : Number.NaN;
  }
  if (typeof valor !== "string") return Number.NaN;

  const bruto = valor.trim();
  if (!bruto) return Number.NaN;

  const normalizado = bruto.includes(",")
    ? bruto.replace(/\./g, "").replace(",", ".")
    : bruto;
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : Number.NaN;
}
