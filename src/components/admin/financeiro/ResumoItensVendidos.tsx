"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
  Package,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ResumoItensVendidos as ResumoItensVendidosDTO } from "@/types/financeiro";

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

type Props = {
  resumoItens: ResumoItensVendidosDTO;
  tamanhoAtivo: string;
  categoriaProdutoAtiva: string;
  itemAtivo: string;
  onSelecionarTamanho: (tamanho: string) => void;
  onSelecionarCategoriaProduto: (categoria: string) => void;
  onSelecionarItem: (nome: string) => void;
};

const LIMITE_INICIAL_PRODUTOS = 12;

export function ResumoItensVendidos({
  resumoItens,
  tamanhoAtivo,
  categoriaProdutoAtiva,
  itemAtivo,
  onSelecionarTamanho,
  onSelecionarCategoriaProduto,
  onSelecionarItem,
}: Props) {
  const [mostrarTodos, setMostrarTodos] = useState(false);

  const produtosVisiveis = mostrarTodos
    ? resumoItens.porProduto
    : resumoItens.porProduto.slice(0, LIMITE_INICIAL_PRODUTOS);
  const temMaisProdutos = resumoItens.porProduto.length > LIMITE_INICIAL_PRODUTOS;

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
            <Package className="h-5 w-5 text-orange-500" />
            Itens vendidos no período
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Clique em um tamanho, categoria ou sabor para filtrar o relatório.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
            <Layers className="h-3.5 w-3.5 text-slate-500" />
            {resumoItens.totalUnidades}{" "}
            {resumoItens.totalUnidades === 1 ? "unidade" : "unidades"}
          </span>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            Itens: {moeda.format(resumoItens.valorTotalItens)}
          </span>
          {resumoItens.totalTaxaEntrega > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
              <Truck className="h-3.5 w-3.5" />
              Entregas ({resumoItens.quantidadeTaxasEntrega}x):{" "}
              {moeda.format(resumoItens.totalTaxaEntrega)}
            </span>
          )}
        </div>
      </div>

      {resumoItens.entradasSemItensQuantidade > 0 && (
        <div className="flex items-start gap-2.5 border-b border-slate-100 bg-slate-50/80 px-5 py-3 text-xs text-slate-600 md:px-6">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span>
            <strong className="font-bold text-slate-800">
              {resumoItens.entradasSemItensQuantidade}{" "}
              {resumoItens.entradasSemItensQuantidade === 1
                ? "entrada sem itens detalhados"
                : "entradas sem itens detalhados"}
            </strong>{" "}
            ({moeda.format(resumoItens.entradasSemItensValor)}) — contabilizadas
            no card <strong className="font-bold text-slate-800">Entradas</strong>,
            mas fora da contagem por produto/tamanho abaixo.
          </span>
        </div>
      )}

      {resumoItens.porProduto.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500">
          Nenhum item vendido encontrado com os filtros aplicados.
        </div>
      ) : (
        <div className="space-y-6 p-5 md:p-6">
          {/* Vendas por tamanho */}
          {resumoItens.porTamanho.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Vendas por tamanho
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {resumoItens.porTamanho.map((grupo) => {
                  const valorFiltro = grupo.tamanho ?? "sem_tamanho";
                  const ativo = tamanhoAtivo === valorFiltro;
                  return (
                    <button
                      key={valorFiltro}
                      type="button"
                      onClick={() =>
                        onSelecionarTamanho(ativo ? "todos" : valorFiltro)
                      }
                      aria-pressed={ativo}
                      className={`rounded-2xl border p-4 text-left transition ${
                        ativo
                          ? "border-orange-500 bg-orange-50 shadow-sm ring-2 ring-orange-500/20"
                          : "border-slate-200 bg-slate-50/60 hover:border-orange-300 hover:bg-orange-50/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-black uppercase tracking-wide ${
                            ativo ? "text-orange-700" : "text-slate-500"
                          }`}
                        >
                          {grupo.tamanho
                            ? `Tamanho ${grupo.tamanho}`
                            : grupo.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                            ativo
                              ? "bg-orange-500 text-white"
                              : "bg-white text-slate-700"
                          }`}
                        >
                          {grupo.quantidade} un
                        </span>
                      </div>
                      <p className="mt-2 text-lg font-black text-slate-900">
                        {moeda.format(grupo.valorTotal)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Vendas por categoria do cardápio */}
          {resumoItens.porCategoriaProduto.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Vendas por categoria do cardápio
              </h3>
              <div className="flex flex-wrap gap-2">
                {resumoItens.porCategoriaProduto.map((grupo) => {
                  const valorFiltro =
                    grupo.categoria === "Avulso / Outros"
                      ? "sem_categoria"
                      : grupo.categoria;
                  const ativo = categoriaProdutoAtiva === valorFiltro;
                  return (
                    <button
                      key={grupo.categoria}
                      type="button"
                      onClick={() =>
                        onSelecionarCategoriaProduto(
                          ativo ? "todas" : valorFiltro,
                        )
                      }
                      aria-pressed={ativo}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                        ativo
                          ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span>{grupo.categoria}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                          ativo
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {grupo.quantidade} un
                      </span>
                      <span
                        className={
                          ativo ? "text-emerald-300" : "text-emerald-700"
                        }
                      >
                        {moeda.format(grupo.valorTotal)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Detalhamento por sabor / produto */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Detalhamento por sabor / produto ({resumoItens.porProduto.length})
              </h3>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Produto / Sabor</th>
                    <th className="px-3 py-3 text-center">Tamanho</th>
                    <th className="px-3 py-3">Categoria</th>
                    <th className="px-3 py-3 text-right">Qtd.</th>
                    <th className="px-3 py-3 text-right">Pedidos</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">% itens</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {produtosVisiveis.map((produto) => {
                    const ativo =
                      itemAtivo.trim().toLowerCase() ===
                      produto.nome.trim().toLowerCase();
                    const percentual =
                      resumoItens.valorTotalItens > 0
                        ? (produto.valorTotal / resumoItens.valorTotalItens) *
                          100
                        : 0;
                    return (
                      <tr
                        key={`${produto.nome}||${produto.tamanho ?? ""}||${produto.categoriaProduto}`}
                        className={`transition ${
                          ativo ? "bg-orange-50/70" : "hover:bg-slate-50/70"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              onSelecionarItem(ativo ? "" : produto.nome)
                            }
                            className={`text-left font-bold transition hover:underline ${
                              ativo
                                ? "text-orange-700"
                                : "text-slate-800 hover:text-orange-600"
                            }`}
                            title="Filtrar por este produto ou sabor"
                          >
                            {produto.nome}
                          </button>
                        </td>
                        <td className="px-3 py-3 text-center">
                          {produto.tamanho ? (
                            <span className="inline-flex rounded-md bg-orange-100 px-2 py-0.5 text-xs font-black text-orange-700">
                              {produto.tamanho}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {produto.categoriaProduto}
                        </td>
                        <td className="px-3 py-3 text-right font-black text-slate-900">
                          {produto.quantidade}
                        </td>
                        <td className="px-3 py-3 text-right text-slate-600">
                          {produto.lancamentos}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-700">
                          {moeda.format(produto.valorTotal)}
                        </td>
                        <td className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                          {percentual.toFixed(1).replace(".", ",")}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {temMaisProdutos && (
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMostrarTodos((atual) => !atual)}
                >
                  {mostrarTodos ? (
                    <>
                      <ChevronUp /> Mostrar menos
                    </>
                  ) : (
                    <>
                      <ChevronDown /> Ver todos os {resumoItens.porProduto.length}{" "}
                      itens
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
