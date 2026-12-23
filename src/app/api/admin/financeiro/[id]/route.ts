import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireFinanceAuth } from "@/lib/auth";
import {
  dataUtc,
  invalidarCacheFinanceiro,
  parseValorLancamento,
  serializarLancamento,
} from "@/lib/financeiro";
import {
  itensEntradaSchema,
  prepararItensEntrada,
  taxaEntregaSchema,
} from "@/lib/financeiro-itens";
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

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { authenticated } = await requireFinanceAuth();
    if (!authenticated) {
      return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
    }

    const id = Number((await params).id);
    const existente = await prisma.lancamentoFinanceiro.findUnique({ where: { id } });
    if (!existente) {
      return NextResponse.json({ erro: "Lançamento não encontrado" }, { status: 404 });
    }
    if (existente.origem === "pedido") {
      return NextResponse.json(
        { erro: "Receitas de pedidos não podem ser alteradas manualmente" },
        { status: 409 },
      );
    }

    const validacao = lancamentoSchema.safeParse(await request.json());
    if (!validacao.success) {
      return NextResponse.json({ erro: "Revise os dados informados" }, { status: 400 });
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

    const atualizado = await prisma.lancamentoFinanceiro.update({
      where: { id },
      data: {
        ...dados,
        valor,
        observacoes: validacao.data.observacoes || null,
        dataCompetencia: dataUtc(validacao.data.dataCompetencia),
        ...(itensPreparados && "itens" in itensPreparados
          ? {
              itens: {
                deleteMany: {},
                create: itensPreparados.itens,
              },
            }
          : dados.tipo === "despesa"
            ? { itens: { deleteMany: {} } }
            : {}),
      },
      include: { itens: { orderBy: { id: "asc" } } },
    });
    invalidarCacheFinanceiro();
    return NextResponse.json(serializarLancamento(atualizado));
  } catch (error) {
    console.error("Erro ao atualizar lançamento:", error);
    return NextResponse.json({ erro: "Não foi possível atualizar" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: RouteParams) {
  try {
    const { authenticated } = await requireFinanceAuth();
    if (!authenticated) {
      return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
    }

    const id = Number((await params).id);
    const existente = await prisma.lancamentoFinanceiro.findUnique({ where: { id } });
    if (!existente) {
      return NextResponse.json({ erro: "Lançamento não encontrado" }, { status: 404 });
    }
    if (existente.origem === "pedido") {
      return NextResponse.json(
        { erro: "Receitas de pedidos não podem ser excluídas" },
        { status: 409 },
      );
    }

    await prisma.lancamentoFinanceiro.delete({ where: { id } });
    invalidarCacheFinanceiro();
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    console.error("Erro ao excluir lançamento:", error);
    return NextResponse.json({ erro: "Não foi possível excluir" }, { status: 500 });
  }
}
