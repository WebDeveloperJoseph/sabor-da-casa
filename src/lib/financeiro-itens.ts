import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { parseValorLancamento } from "@/lib/financeiro";

const quantidadeSchema = z.number().int().min(1).max(999);

export function parseTaxaEntregaOpcional(valor: unknown) {
  if (
    valor === undefined ||
    valor === null ||
    (typeof valor === "string" && valor.trim() === "")
  ) {
    return undefined;
  }
  return parseValorLancamento(valor);
}

export const taxaEntregaSchema = z.preprocess(
  parseTaxaEntregaOpcional,
  z.number().min(0).max(99_999_999).optional(),
);

export const itensEntradaSchema = z
  .array(
    z.discriminatedUnion("origemItem", [
      z.object({
        origemItem: z.literal("cardapio"),
        pratoId: z.number().int().positive(),
        tamanho: z.string().trim().max(10).nullable(),
        quantidade: quantidadeSchema,
      }),
      z.object({
        origemItem: z.literal("avulso"),
        nome: z.string().trim().min(2).max(200),
        quantidade: quantidadeSchema,
        valorUnitario: z.preprocess(
          parseValorLancamento,
          z.number().positive().max(99_999_999),
        ),
      }),
    ]),
  )
  .min(1)
  .max(20)
  .optional();

export type ItemEntradaInput = NonNullable<z.infer<typeof itensEntradaSchema>>[number];

type ItemFinanceiroCreate = {
  pratoId: number | null;
  nome: string;
  tamanho: string | null;
  quantidade: number;
  valorUnitario: number;
};

type PreparacaoItens =
  | { erro: string }
  | { itens: ItemFinanceiroCreate[]; valor: number };

export async function prepararItensEntrada(
  itens: ItemEntradaInput[],
  taxaEntrega = 0,
): Promise<PreparacaoItens> {
  const idsPratos = [
    ...new Set(
      itens.flatMap((item) =>
        item.origemItem === "cardapio" ? [item.pratoId] : [],
      ),
    ),
  ];
  const pratos = idsPratos.length
    ? await prisma.prato.findMany({
        where: { id: { in: idsPratos } },
        select: {
          id: true,
          nome: true,
          preco: true,
          tamanhos: {
            select: { tamanho: true, preco: true },
          },
        },
      })
    : [];
  const pratosPorId = new Map(pratos.map((prato) => [prato.id, prato]));

  let totalCentavos = 0;
  const itensSalvos: ItemFinanceiroCreate[] = [];

  for (const item of itens) {
    if (item.origemItem === "avulso") {
      const centavosUnitarios = Math.round(item.valorUnitario * 100);
      totalCentavos += centavosUnitarios * item.quantidade;
      itensSalvos.push({
        pratoId: null,
        nome: item.nome,
        tamanho: null,
        quantidade: item.quantidade,
        valorUnitario: centavosUnitarios / 100,
      });
      continue;
    }

    const prato = pratosPorId.get(item.pratoId);
    if (!prato) return { erro: "Um dos pratos selecionados não está disponível." };

    const tamanho = item.tamanho
      ? prato.tamanhos.find((opcao) => opcao.tamanho === item.tamanho)
      : undefined;
    if (prato.tamanhos.length > 0 && !tamanho) {
      return { erro: `Selecione um tamanho válido para ${prato.nome}.` };
    }
    if (prato.tamanhos.length === 0 && item.tamanho) {
      return { erro: `O prato ${prato.nome} não possui tamanhos cadastrados.` };
    }

    const valorUnitario = Number(tamanho?.preco ?? prato.preco);
    const centavosUnitarios = Math.round(valorUnitario * 100);
    totalCentavos += centavosUnitarios * item.quantidade;
    itensSalvos.push({
      pratoId: prato.id,
      nome: prato.nome,
      tamanho: tamanho?.tamanho ?? null,
      quantidade: item.quantidade,
      valorUnitario: centavosUnitarios / 100,
    });
  }

  const centavosTaxa =
    Number.isFinite(taxaEntrega) && taxaEntrega > 0
      ? Math.round(taxaEntrega * 100)
      : 0;
  if (centavosTaxa >= 1) {
    totalCentavos += centavosTaxa;
    itensSalvos.push({
      pratoId: null,
      nome: "Taxa de entrega",
      tamanho: null,
      quantidade: 1,
      valorUnitario: centavosTaxa / 100,
    });
  }

  if (totalCentavos <= 0 || totalCentavos > 9_999_999_900) {
    return { erro: "O valor total dos itens deve ser maior que zero e válido." };
  }

  return { itens: itensSalvos, valor: totalCentavos / 100 };
}
