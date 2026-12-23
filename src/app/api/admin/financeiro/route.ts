import type { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireFinanceAuth } from "@/lib/auth";
import {
  adicionarDias,
  dataUtc,
  invalidarCacheFinanceiro,
  obterMetadadosFinanceiro,
  parseValorLancamento,
  serializarLancamento,
  sincronizarPedidos,
} from "@/lib/financeiro";
import {
  itensEntradaSchema,
  prepararItensEntrada,
  taxaEntregaSchema,
} from "@/lib/financeiro-itens";
import {
  agregarItensVendidos,
  calcularResumoEEvolucao,
} from "@/lib/financeiro-pedido-itens";
import { prisma } from "@/lib/prisma";

const lancamentoSchema = z.object({
  tipo: z.enum(["entrada", "despesa"]),
  descricao: z.string().trim().min(2).max(200),
  categoria: z.string().trim().min(2).max(100),
  valor: z.preprocess(
    parseValorLancamento,
    z.number().positive().max(99_999_999),
  ).optional(),
  dataCompetencia: z.iso.date(),
  observacoes: z.string().trim().max(1000).optional().nullable(),
  itens: itensEntradaSchema,
  taxaEntrega: taxaEntregaSchema,
});

function periodoPadrao() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const ultimoDia = new Date(ano, agora.getMonth() + 1, 0).getDate();

  return {
    inicio: `${ano}-${mes}-01`,
    fim: `${ano}-${mes}-${String(ultimoDia).padStart(2, "0")}`,
  };
}

export async function GET(request: NextRequest) {
  try {
    const { authenticated } = await requireFinanceAuth();
    if (!authenticated) {
      return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
    }

    const sincronizarParam = request.nextUrl.searchParams.get("sincronizar");
    const forcarSincronizacao = sincronizarParam === "1";
    if (sincronizarParam !== "0") {
      await sincronizarPedidos({ forcar: forcarSincronizacao });
    }

    const padrao = periodoPadrao();
    const inicio = request.nextUrl.searchParams.get("inicio") ?? padrao.inicio;
    const fim = request.nextUrl.searchParams.get("fim") ?? padrao.fim;
    const tipo = request.nextUrl.searchParams.get("tipo") ?? "todos";
    const categoria = request.nextUrl.searchParams.get("categoria") ?? "todas";
    const busca = request.nextUrl.searchParams.get("busca")?.trim() ?? "";
    const tamanho = request.nextUrl.searchParams.get("tamanho")?.trim() ?? "todos";
    const itemFiltro = request.nextUrl.searchParams.get("item")?.trim() ?? "";
    const categoriaProduto =
      request.nextUrl.searchParams.get("categoriaProduto")?.trim() ?? "todas";
    const exportarTodos = request.nextUrl.searchParams.get("exportar") === "todos";
    const pagina = Math.max(1, Number(request.nextUrl.searchParams.get("pagina")) || 1);
    const porPagina = Math.min(
      100,
      Math.max(10, Number(request.nextUrl.searchParams.get("porPagina")) || 25),
    );

    if (!z.iso.date().safeParse(inicio).success || !z.iso.date().safeParse(fim).success) {
      return NextResponse.json({ erro: "Período inválido" }, { status: 400 });
    }

    const dataInicio = dataUtc(inicio);
    const dataFimExclusiva = adicionarDias(dataUtc(fim), 1);
    if (dataInicio >= dataFimExclusiva) {
      return NextResponse.json(
        { erro: "A data inicial deve ser anterior à data final" },
        { status: 400 },
      );
    }

    const itemWhere: Prisma.LancamentoFinanceiroItemWhereInput = {};
    if (tamanho === "sem_tamanho") {
      itemWhere.tamanho = null;
    } else if (tamanho && tamanho !== "todos") {
      itemWhere.tamanho = { equals: tamanho, mode: "insensitive" };
    }
    if (itemFiltro) {
      itemWhere.nome = { contains: itemFiltro, mode: "insensitive" };
    }
    if (categoriaProduto === "sem_categoria") {
      itemWhere.pratoId = null;
    } else if (categoriaProduto && categoriaProduto !== "todas") {
      itemWhere.prato = { is: { categoria: { nome: categoriaProduto } } };
    }
    const temFiltroItem = Object.keys(itemWhere).length > 0;

    const where: Prisma.LancamentoFinanceiroWhereInput = {
      dataCompetencia: { gte: dataInicio, lt: dataFimExclusiva },
      ...(tipo === "entrada" || tipo === "despesa" ? { tipo } : {}),
      ...(categoria !== "todas" ? { categoria } : {}),
      ...(temFiltroItem ? { itens: { some: itemWhere } } : {}),
      ...(busca
        ? {
            OR: [
              { descricao: { contains: busca, mode: "insensitive" as const } },
              { categoria: { contains: busca, mode: "insensitive" as const } },
              { observacoes: { contains: busca, mode: "insensitive" as const } },
              {
                itens: {
                  some: {
                    nome: { contains: busca, mode: "insensitive" as const },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [
      metadados,
      lancamentos,
      resumoAgrupado,
      despesasAgrupadas,
      itensParaResumo,
      entradasSemItens,
    ] = await Promise.all([
      obterMetadadosFinanceiro({ forcar: forcarSincronizacao }),
      prisma.lancamentoFinanceiro.findMany({
        where,
        orderBy: [{ dataCompetencia: "desc" }, { id: "desc" }],
        include: {
          itens: { orderBy: { id: "asc" } },
        },
        ...(!exportarTodos
          ? { skip: (pagina - 1) * porPagina, take: porPagina }
          : {}),
      }),
      prisma.lancamentoFinanceiro.groupBy({
        by: ["dataCompetencia", "tipo", "origem"],
        where,
        _sum: { valor: true },
        _count: { _all: true },
        orderBy: { dataCompetencia: "asc" },
      }),
      tipo === "entrada"
        ? Promise.resolve([])
        : prisma.lancamentoFinanceiro.groupBy({
            by: ["categoria"],
            where: { ...where, tipo: "despesa" },
            _sum: { valor: true },
            orderBy: { _sum: { valor: "desc" } },
          }),
      tipo === "despesa"
        ? Promise.resolve([])
        : prisma.lancamentoFinanceiroItem.findMany({
            where: {
              ...itemWhere,
              lancamento: where,
            },
            select: {
              lancamentoId: true,
              pratoId: true,
              nome: true,
              tamanho: true,
              quantidade: true,
              valorUnitario: true,
            },
          }),
      tipo === "despesa" || temFiltroItem
        ? Promise.resolve({ _count: { _all: 0 }, _sum: { valor: null } })
        : prisma.lancamentoFinanceiro.aggregate({
            where: { ...where, tipo: "entrada", itens: { none: {} } },
            _count: { _all: true },
            _sum: { valor: true },
          }),
    ]);

    const { resumo, evolucao } = calcularResumoEEvolucao(resumoAgrupado);
    const totalLancamentos = resumo.lancamentos;

    const resumoItens = {
      ...agregarItensVendidos(
        itensParaResumo.map((linha) => ({
          lancamentoId: linha.lancamentoId,
          pratoId: linha.pratoId,
          nome: linha.nome,
          tamanho: linha.tamanho,
          quantidade: linha.quantidade,
          valorUnitario: linha.valorUnitario,
          categoriaProduto:
            linha.pratoId != null
              ? (metadados.categoriaPorPratoId.get(linha.pratoId) ?? null)
              : null,
        })),
      ),
      entradasSemItensQuantidade: entradasSemItens._count._all,
      entradasSemItensValor: Number(entradasSemItens._sum.valor ?? 0),
    };

    return NextResponse.json({
      resumo,
      resumoItens,
      lancamentos: lancamentos.map((lancamento) =>
        serializarLancamento(lancamento, metadados.categoriaPorPratoId),
      ),
      evolucao,
      despesasPorCategoria: despesasAgrupadas.map((grupo) => ({
        categoria: grupo.categoria,
        valor: Number(grupo._sum?.valor ?? 0),
      })),
      categorias: metadados.categorias,
      tamanhosDisponiveis: metadados.tamanhosDisponiveis,
      categoriasProduto: metadados.categoriasProduto,
      periodo: { inicio, fim },
      paginacao: {
        pagina,
        porPagina,
        total: totalLancamentos,
        totalPaginas: Math.max(1, Math.ceil(totalLancamentos / porPagina)),
      },
    });
  } catch (error) {
    console.error("Erro ao consultar financeiro:", error);
    return NextResponse.json(
      { erro: "Não foi possível carregar o financeiro" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { authenticated } = await requireFinanceAuth();
    if (!authenticated) {
      return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
    }

    const validacao = lancamentoSchema.safeParse(await request.json());
    if (!validacao.success) {
      return NextResponse.json(
        { erro: "Revise os dados informados", detalhes: validacao.error.flatten() },
        { status: 400 },
      );
    }

    const { itens, taxaEntrega, ...dados } = validacao.data;
    let valor = dados.valor;
    let itensPreparados: Awaited<ReturnType<typeof prepararItensEntrada>> | null = null;

    if (taxaEntrega != null && taxaEntrega > 0 && dados.tipo !== "entrada") {
      return NextResponse.json(
        { erro: "Taxa de entrega só pode ser informada em lançamentos de entrada." },
        { status: 400 },
      );
    }

    if (itens) {
      if (dados.tipo !== "entrada") {
        return NextResponse.json(
          { erro: "Itens só podem ser informados em lançamentos de entrada." },
          { status: 400 },
        );
      }
      itensPreparados = await prepararItensEntrada(itens, taxaEntrega ?? 0);
      if ("erro" in itensPreparados) {
        return NextResponse.json({ erro: itensPreparados.erro }, { status: 400 });
      }
      valor = itensPreparados.valor;
    }
    if (valor == null) {
      return NextResponse.json({ erro: "Informe o valor do lançamento." }, { status: 400 });
    }

    const lancamento = await prisma.lancamentoFinanceiro.create({
      data: {
        ...dados,
        valor,
        origem: "manual",
        observacoes: validacao.data.observacoes || null,
        dataCompetencia: dataUtc(validacao.data.dataCompetencia),
        ...(itensPreparados && "itens" in itensPreparados
          ? { itens: { create: itensPreparados.itens } }
          : {}),
      },
      include: { itens: { orderBy: { id: "asc" } } },
    });

    invalidarCacheFinanceiro();
    return NextResponse.json(serializarLancamento(lancamento), { status: 201 });
  } catch (error) {
    console.error("Erro ao criar lançamento:", error);
    return NextResponse.json(
      { erro: "Não foi possível salvar o lançamento" },
      { status: 500 },
    );
  }
}
