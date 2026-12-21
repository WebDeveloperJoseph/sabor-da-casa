import { NextResponse } from "next/server";

import { requireFinanceAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { authenticated } = await requireFinanceAuth();
    if (!authenticated) {
      return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
    }

    const pratos = await prisma.prato.findMany({
      where: { ativo: true },
      select: {
        id: true,
        nome: true,
        preco: true,
        tamanhos: {
          where: { ativo: true },
          select: { tamanho: true, preco: true },
          orderBy: { tamanho: "asc" },
        },
      },
      orderBy: { nome: "asc" },
    });

    return NextResponse.json(
      pratos.map((prato) => ({
        id: prato.id,
        nome: prato.nome,
        preco: Number(prato.preco),
        tamanhos: prato.tamanhos.map((tamanho) => ({
          tamanho: tamanho.tamanho,
          preco: Number(tamanho.preco),
        })),
      })),
    );
  } catch (error) {
    console.error("Erro ao consultar cardápio financeiro:", error);
    return NextResponse.json(
      { erro: "Não foi possível carregar o cardápio" },
      { status: 500 },
    );
  }
}
