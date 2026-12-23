import type { FinanceiroResponse } from "@/types/financeiro";

const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export async function exportarFinanceiroPdf(dados: FinanceiroResponse) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const largura = doc.internal.pageSize.getWidth();
  const altura = doc.internal.pageSize.getHeight();
  const margem = 14;

  function cabecalho() {
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, largura, 38, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Sabor da Casa", margem, 16);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    doc.text("Relatorio financeiro gerencial", margem, 24);
    doc.text(`${formatarData(dados.periodo.inicio)} a ${formatarData(dados.periodo.fim)}`, margem, 31);
  }

  cabecalho();
  const cards = [
    ["Entradas", moeda(dados.resumo.entradas), [16, 185, 129]],
    ["Despesas", moeda(dados.resumo.despesas), [244, 63, 94]],
    ["Saldo", moeda(dados.resumo.saldo), dados.resumo.saldo >= 0 ? [37, 99, 235] : [244, 63, 94]],
  ] as const;
  cards.forEach(([titulo, valor, cor], index) => {
    const x = margem + index * 61;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, 46, 56, 25, 3, 3, "F");
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text(titulo.toUpperCase(), x + 4, 54);
    doc.setTextColor(cor[0], cor[1], cor[2]);
    doc.setFontSize(12);
    doc.text(valor, x + 4, 64);
  });

  let y = 84;
  const colunas = [margem, 37, 62, 126, 164];

  function garantirEspaco(alturaNecessaria: number) {
    if (y + alturaNecessaria > altura - 16) {
      doc.addPage();
      cabecalho();
      y = 48;
      return true;
    }
    return false;
  }

  // Resumo de itens vendidos no período
  if (dados.resumoItens.porProduto.length > 0) {
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Resumo de itens vendidos", margem, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const resumoTamanhos = dados.resumoItens.porTamanho
      .map((grupo) => `${grupo.tamanho ?? "Sem tam."}: ${grupo.quantidade} un`)
      .join(" | ");
    const linhaResumo = `Total: ${dados.resumoItens.totalUnidades} un (${moeda(dados.resumoItens.valorTotalItens)})${resumoTamanhos ? `  -  ${resumoTamanhos}` : ""}`;
    const linhasResumo = doc.splitTextToSize(linhaResumo, largura - margem * 2);
    doc.text(linhasResumo, margem, y);
    y += linhasResumo.length * 4 + 3;

    function cabecalhoResumoItens() {
      doc.setFillColor(241, 245, 249);
      doc.rect(margem, y - 4.5, largura - margem * 2, 7, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text("Produto / Sabor", margem + 1, y);
      doc.text("Tam.", 122, y);
      doc.text("Qtd.", 146, y, { align: "right" });
      doc.text("Total", largura - margem, y, { align: "right" });
      y += 6;
    }

    garantirEspaco(16);
    cabecalhoResumoItens();

    for (const produto of dados.resumoItens.porProduto) {
      if (garantirEspaco(8)) {
        cabecalhoResumoItens();
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(51, 65, 85);
      const nomeQuebrado = doc.splitTextToSize(produto.nome, 102);
      const alturaLinha = Math.max(5.5, nomeQuebrado.length * 3.8 + 1.5);
      doc.text(nomeQuebrado, margem + 1, y);
      doc.text(produto.tamanho ?? "-", 122, y);
      doc.text(String(produto.quantidade), 146, y, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.text(moeda(produto.valorTotal), largura - margem, y, { align: "right" });
      doc.setDrawColor(226, 232, 240);
      doc.line(margem, y + alturaLinha - 3, largura - margem, y + alturaLinha - 3);
      y += alturaLinha;
    }

    y += 6;
  }

  garantirEspaco(22);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Movimentacoes do periodo", margem, y);
  y += 7;

  function cabecalhoTabela() {
    doc.setFillColor(241, 245, 249);
    doc.rect(margem, y - 5, largura - margem * 2, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    ["Data", "Tipo", "Descricao", "Categoria", "Valor"].forEach((texto, index) => doc.text(texto, colunas[index], y));
    y += 7;
  }
  cabecalhoTabela();

  for (const item of dados.lancamentos) {
    const linhasDescricao = doc.splitTextToSize(item.descricao, 60);
    const textoItens =
      item.itens.length > 0
        ? item.itens
            .map(
              (linha) =>
                `${linha.quantidade}x ${linha.nome}${linha.tamanho ? ` (${linha.tamanho})` : ""} - ${moeda(linha.valorUnitario * linha.quantidade)}`,
            )
            .join("; ")
        : "";
    const linhasItens = textoItens ? doc.splitTextToSize(textoItens, 118) : [];
    const alturaBloco =
      Math.max(5.5, linhasDescricao.length * 3.8) +
      (linhasItens.length > 0 ? linhasItens.length * 3.4 + 1.5 : 0) +
      4;

    if (garantirEspaco(alturaBloco)) {
      cabecalhoTabela();
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    doc.text(formatarData(item.dataCompetencia), colunas[0], y);
    doc.setTextColor(item.tipo === "entrada" ? 5 : 190, item.tipo === "entrada" ? 150 : 24, item.tipo === "entrada" ? 105 : 93);
    doc.text(item.tipo === "entrada" ? "Entrada" : "Despesa", colunas[1], y);
    doc.setTextColor(51, 65, 85);
    doc.text(linhasDescricao, colunas[2], y);
    doc.text(doc.splitTextToSize(item.categoria, 34)[0], colunas[3], y);
    doc.setFont("helvetica", "bold");
    doc.text(moeda(item.valor), largura - margem, y, { align: "right" });

    let yLinhaFinal = y + Math.max(4, linhasDescricao.length * 3.8);
    if (linhasItens.length > 0) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.8);
      doc.setTextColor(100, 116, 139);
      doc.text(linhasItens, colunas[2], yLinhaFinal + 0.8);
      yLinhaFinal += linhasItens.length * 3.4 + 1.5;
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(margem, yLinhaFinal + 1.5, largura - margem, yLinhaFinal + 1.5);
    y = yLinhaFinal + 5.5;
  }

  const paginas = doc.getNumberOfPages();
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`Gerado em ${new Date().toLocaleString("pt-BR")} | Pagina ${pagina} de ${paginas}`, largura / 2, altura - 7, { align: "center" });
  }

  doc.save(`financeiro-${dados.periodo.inicio}-${dados.periodo.fim}.pdf`);
}

export function exportarFinanceiroCsv(dados: FinanceiroResponse) {
  const escapar = (valor: string | number | null) => `"${String(valor ?? "").replaceAll('"', '""')}"`;
  const linhas = [
    ["Data", "Tipo", "Origem", "Descricao", "Itens", "Categoria", "Valor", "Observacoes"],
    ...dados.lancamentos.map((item) => [
      item.dataCompetencia,
      item.tipo,
      item.origem,
      item.descricao,
      item.itens.map((linha) =>
        `${linha.quantidade}x ${linha.nome}${linha.tamanho ? ` (${linha.tamanho})` : ""} - ${moeda(linha.valorUnitario)}`,
      ).join(" | "),
      item.categoria,
      item.valor.toFixed(2).replace(".", ","),
      item.observacoes,
    ]),
  ];
  const csv = `\uFEFF${linhas.map((linha) => linha.map(escapar).join(";")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `financeiro-${dados.periodo.inicio}-${dados.periodo.fim}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportarItensFinanceiroCsv(dados: FinanceiroResponse) {
  const escapar = (valor: string | number | null) =>
    `"${String(valor ?? "").replaceAll('"', '""')}"`;
  const linhasItens = dados.lancamentos.flatMap((lancamento) =>
    lancamento.itens.map((item) => [
      lancamento.dataCompetencia,
      lancamento.descricao,
      lancamento.pedidoId ? `#${lancamento.pedidoId}` : "",
      lancamento.origem,
      lancamento.categoria,
      item.categoriaProduto ?? "Avulso / Outros",
      item.nome,
      item.tamanho ?? "",
      item.quantidade,
      item.valorUnitario.toFixed(2).replace(".", ","),
      (item.valorUnitario * item.quantidade).toFixed(2).replace(".", ","),
      lancamento.observacoes,
    ]),
  );

  const linhas = [
    [
      "Data",
      "Lancamento",
      "Pedido",
      "Origem",
      "Categoria Financeira",
      "Categoria Produto",
      "Produto / Sabor",
      "Tamanho",
      "Quantidade",
      "Valor Unitario",
      "Subtotal",
      "Observacoes",
    ],
    ...linhasItens,
  ];

  const csv = `\uFEFF${linhas.map((linha) => linha.map(escapar).join(";")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `financeiro-itens-${dados.periodo.inicio}-${dados.periodo.fim}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function formatarData(data: string) {
  return new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR");
}
