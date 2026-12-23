import assert from "node:assert/strict";
import test from "node:test";

import {
  agregarItensVendidos,
  calcularResumoEEvolucao,
  extrairNomeItemPedido,
  formatarDescricaoPedido,
  formatarObservacoesPedido,
  montarItensFinanceirosDoPedido,
  ordenarTamanho,
} from "../financeiro-pedido-itens";

test("monta itens separados para pedido com 3 pizzas, 2 refrigerantes, salgados e taxa de entrega", () => {
  const itens = montarItensFinanceirosDoPedido({
    valorTotal: 205.5,
    itens: [
      {
        pratoId: 10,
        nomePrato: "Calabresa",
        quantidade: 2,
        precoUnit: 55,
        subtotal: 110,
        tamanho: "g",
      },
      {
        pratoId: 11,
        nomePrato: "Frango com Catupiry",
        quantidade: 1,
        precoUnit: 46,
        subtotal: 46,
        tamanho: "M",
      },
      {
        pratoId: 20,
        nomePrato: "Coca-Cola 2L",
        quantidade: 2,
        precoUnit: 12,
        subtotal: 24,
        tamanho: null,
      },
      {
        pratoId: 30,
        nomePrato: "Coxinha de frango",
        quantidade: 3,
        precoUnit: 6.5,
        subtotal: 19.5,
        tamanho: null,
      },
    ],
  });

  assert.equal(itens.length, 5);
  assert.deepEqual(itens[0], {
    pratoId: 10,
    nome: "Calabresa",
    tamanho: "G",
    quantidade: 2,
    valorUnitario: 55,
  });
  assert.deepEqual(itens[1], {
    pratoId: 11,
    nome: "Frango com Catupiry",
    tamanho: "M",
    quantidade: 1,
    valorUnitario: 46,
  });
  assert.deepEqual(itens[2], {
    pratoId: 20,
    nome: "Coca-Cola 2L",
    tamanho: null,
    quantidade: 2,
    valorUnitario: 12,
  });
  assert.deepEqual(itens[3], {
    pratoId: 30,
    nome: "Coxinha de frango",
    tamanho: null,
    quantidade: 3,
    valorUnitario: 6.5,
  });
  assert.deepEqual(itens[4], {
    pratoId: null,
    nome: "Taxa de entrega",
    tamanho: null,
    quantidade: 1,
    valorUnitario: 6,
  });

  const soma = itens.reduce(
    (acc, item) => acc + item.quantidade * item.valorUnitario,
    0,
  );
  assert.equal(Math.round(soma * 100) / 100, 205.5);
});

test("extrai sabores de pizza de 2 sabores (pratoId 999) sem vazar adicionais ou bebidas", () => {
  const nome = extrairNomeItemPedido({
    pratoId: 999,
    nomePrato: "Pizza de 2 sabores",
    observacoes:
      "Sabores: Calabresa + Frango com Catupiry | Adicionais: Bacon (+R$ 3,00) | Borda extra: Catupiry (+R$ 8,00) | Bebidas: Coca-Cola 2L x1 (R$ 12,00)",
  });

  assert.equal(nome, "Pizza 2 sabores: Calabresa + Frango com Catupiry");
});

test("extrai sabor único quando pizza personalizada tem apenas 1 sabor", () => {
  const nome = extrairNomeItemPedido({
    pratoId: 999,
    nomePrato: "Pizza personalizada",
    observacoes: "Sabores: Calabresa | Borda extra: Cheddar (+R$ 8,00)",
  });

  assert.equal(nome, "Calabresa");
});

test("usa fallback de subtotal/quantidade quando precoUnit estiver zerado", () => {
  const itens = montarItensFinanceirosDoPedido({
    valorTotal: 90,
    itens: [
      {
        pratoId: 12,
        nomePrato: "Portuguesa",
        quantidade: 2,
        precoUnit: 0,
        subtotal: 90,
        tamanho: "m",
      },
    ],
  });

  assert.equal(itens.length, 1);
  assert.equal(itens[0].valorUnitario, 45);
  assert.equal(itens[0].tamanho, "M");
});

test("formata descricao e observacoes do pedido incluindo bordas", () => {
  assert.equal(
    formatarDescricaoPedido({ id: 42, nomeCliente: " Maria Silva " }),
    "Pedido #42 - Maria Silva",
  );
  assert.equal(
    formatarDescricaoPedido({ id: 42, nomeCliente: "" }),
    "Pedido #42",
  );

  assert.equal(
    formatarObservacoesPedido({
      observacoes: "Entregar no portão azul",
      itens: [
        {
          pratoId: 10,
          nomePrato: "Calabresa",
          quantidade: 1,
          precoUnit: 55,
          subtotal: 55,
          tamanho: "G",
          bordaNome: "Catupiry",
        },
        {
          pratoId: 20,
          nomePrato: "Guaraná 2L",
          quantidade: 1,
          precoUnit: 10,
          subtotal: 10,
          bordaNome: null,
        },
      ],
    }),
    "Bordas: Calabresa (G): Catupiry | Entregar no portão azul",
  );
  assert.equal(
    formatarObservacoesPedido({
      observacoes: "   ",
      itens: [],
    }),
    null,
  );
});

test("ordena tamanhos na ordem canônica P, M, G, GG, F e sem tamanho por último", () => {
  const lista = [null, "F", "X", "G", "P", "GG", "M", "B"];
  lista.sort(ordenarTamanho);
  assert.deepEqual(lista, ["P", "M", "G", "GG", "F", "B", "X", null]);
});

test("agrega itens vendidos separando taxa de entrega, tamanhos, categorias e produtos", () => {
  const resumo = agregarItensVendidos([
    {
      lancamentoId: 1,
      pratoId: 10,
      nome: "Calabresa",
      tamanho: "G",
      quantidade: 2,
      valorUnitario: 55,
      categoriaProduto: "Pizzas",
    },
    {
      lancamentoId: 2,
      pratoId: 10,
      nome: "Calabresa",
      tamanho: "G",
      quantidade: 1,
      valorUnitario: 55,
      categoriaProduto: "Pizzas",
    },
    {
      lancamentoId: 2,
      pratoId: 11,
      nome: "Frango com Catupiry",
      tamanho: "M",
      quantidade: 1,
      valorUnitario: 46,
      categoriaProduto: "Pizzas",
    },
    {
      lancamentoId: 1,
      pratoId: 20,
      nome: "Coca-Cola 2L",
      tamanho: null,
      quantidade: 2,
      valorUnitario: 12,
      categoriaProduto: "Bebidas",
    },
    {
      lancamentoId: 1,
      pratoId: null,
      nome: "Taxa de entrega",
      tamanho: null,
      quantidade: 1,
      valorUnitario: 6,
      categoriaProduto: null,
    },
    {
      lancamentoId: 2,
      pratoId: null,
      nome: "Taxa de entrega",
      tamanho: null,
      quantidade: 1,
      valorUnitario: 8,
      categoriaProduto: null,
    },
  ]);

  assert.equal(resumo.totalUnidades, 6);
  assert.equal(resumo.valorTotalItens, 235);
  assert.equal(resumo.totalTaxaEntrega, 14);
  assert.equal(resumo.quantidadeTaxasEntrega, 2);

  assert.deepEqual(resumo.porTamanho, [
    { tamanho: "M", label: "M", quantidade: 1, valorTotal: 46 },
    { tamanho: "G", label: "G", quantidade: 3, valorTotal: 165 },
    { tamanho: null, label: "Sem tamanho", quantidade: 2, valorTotal: 24 },
  ]);

  assert.deepEqual(resumo.porCategoriaProduto, [
    { categoria: "Pizzas", quantidade: 4, valorTotal: 211 },
    { categoria: "Bebidas", quantidade: 2, valorTotal: 24 },
  ]);

  assert.deepEqual(resumo.porProduto, [
    {
      nome: "Calabresa",
      tamanho: "G",
      categoriaProduto: "Pizzas",
      quantidade: 3,
      valorTotal: 165,
      lancamentos: 2,
    },
    {
      nome: "Coca-Cola 2L",
      tamanho: null,
      categoriaProduto: "Bebidas",
      quantidade: 2,
      valorTotal: 24,
      lancamentos: 1,
    },
    {
      nome: "Frango com Catupiry",
      tamanho: "M",
      categoriaProduto: "Pizzas",
      quantidade: 1,
      valorTotal: 46,
      lancamentos: 1,
    },
  ]);
});

test("agrega corretamente um subconjunto filtrado (ex.: apenas tamanho G)", () => {
  const resumo = agregarItensVendidos([
    {
      lancamentoId: 10,
      pratoId: 1,
      nome: "Calabresa",
      tamanho: "G",
      quantidade: 4,
      valorUnitario: 55,
      categoriaProduto: "Pizzas",
    },
  ]);

  assert.equal(resumo.totalUnidades, 4);
  assert.equal(resumo.valorTotalItens, 220);
  assert.equal(resumo.totalTaxaEntrega, 0);
  assert.equal(resumo.porTamanho.length, 1);
  assert.equal(resumo.porTamanho[0].tamanho, "G");
});

test("calcula resumo e evolução diária ordenada a partir de grupos do banco", () => {
  const resultado = calcularResumoEEvolucao([
    {
      dataCompetencia: new Date("2026-12-03T00:00:00.000Z"),
      tipo: "entrada",
      origem: "pedido",
      _sum: { valor: 120.5 },
      _count: { _all: 2 },
    },
    {
      dataCompetencia: new Date("2026-12-01T00:00:00.000Z"),
      tipo: "entrada",
      origem: "manual",
      _sum: { valor: 50 },
      _count: { _all: 1 },
    },
    {
      dataCompetencia: new Date("2026-12-01T00:00:00.000Z"),
      tipo: "despesa",
      origem: "manual",
      _sum: { valor: 40.25 },
      _count: { _all: 1 },
    },
    {
      dataCompetencia: new Date("2026-12-03T00:00:00.000Z"),
      tipo: "entrada",
      origem: "pedido",
      _sum: { valor: 79.5 },
      _count: { _all: 1 },
    },
  ]);

  assert.deepEqual(resultado.resumo, {
    entradas: 250,
    despesas: 40.25,
    saldo: 209.75,
    pedidos: 3,
    ticketMedio: 200 / 3,
    lancamentos: 5,
  });

  assert.deepEqual(resultado.evolucao, [
    {
      data: "2026-12-01",
      entradas: 50,
      despesas: 40.25,
      saldo: 9.75,
    },
    {
      data: "2026-12-03",
      entradas: 200,
      despesas: 0,
      saldo: 200,
    },
  ]);
});
