"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FinanceiroResponse, LancamentoFinanceiroDTO } from "@/types/financeiro";

import {
  exportarFinanceiroCsv,
  exportarFinanceiroPdf,
  exportarItensFinanceiroCsv,
} from "./exportar-relatorio";
import { GraficoCategorias, GraficoEvolucao } from "./GraficosFinanceiros";
import { LancamentoDialog } from "./LancamentoDialog";
import { ResumoItensVendidos } from "./ResumoItensVendidos";

type Filtros = {
  mes: string;
  inicio: string;
  fim: string;
  tipo: string;
  categoria: string;
  categoriaProduto: string;
  tamanho: string;
  item: string;
  busca: string;
};

function intervaloDoMes(mesIso: string) {
  const match = mesIso.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  if (!Number.isInteger(ano) || !Number.isInteger(mes) || mes < 1 || mes > 12) {
    return null;
  }
  const ultimoDia = new Date(ano, mes, 0).getDate();
  const mesPad = String(mes).padStart(2, "0");
  return {
    inicio: `${ano}-${mesPad}-01`,
    fim: `${ano}-${mesPad}-${String(ultimoDia).padStart(2, "0")}`,
  };
}

function filtrosIniciais(): Filtros {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const mesIso = `${ano}-${mes}`;
  const intervalo = intervaloDoMes(mesIso)!;
  return {
    mes: mesIso,
    inicio: intervalo.inicio,
    fim: intervalo.fim,
    tipo: "todos",
    categoria: "todas",
    categoriaProduto: "todas",
    tamanho: "todos",
    item: "",
    busca: "",
  };
}

function criarSearchParams(filtros: Filtros) {
  const params = new URLSearchParams({
    inicio: filtros.inicio,
    fim: filtros.fim,
    tipo: filtros.tipo,
    categoria: filtros.categoria,
    busca: filtros.busca,
    tamanho: filtros.tamanho,
    categoriaProduto: filtros.categoriaProduto,
    item: filtros.item,
  });
  return params;
}

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function FinanceiroDashboard() {
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciais);
  const [filtrosAplicados, setFiltrosAplicados] = useState<Filtros>(filtrosIniciais);
  const [dados, setDados] = useState<FinanceiroResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [exportando, setExportando] = useState(false);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [editando, setEditando] = useState<LancamentoFinanceiroDTO | null>(null);
  const [pagina, setPagina] = useState(1);
  const abortControllerRef = useRef<AbortController | null>(null);
  const sincronizarProximoRef = useRef(true);
  const porPagina = 25;

  const carregar = useCallback(
    async (opcoes?: { sincronizar?: boolean }) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const deveSincronizar =
        opcoes?.sincronizar ?? sincronizarProximoRef.current;
      sincronizarProximoRef.current = false;

      setCarregando(true);
      try {
        const params = criarSearchParams(filtrosAplicados);
        params.set("pagina", String(pagina));
        params.set("porPagina", String(porPagina));
        params.set("sincronizar", deveSincronizar ? "1" : "0");
        const resposta = await fetch(`/api/admin/financeiro?${params}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const corpo = await resposta.json();
        if (!resposta.ok) {
          throw new Error(corpo.erro ?? "Não foi possível carregar os dados");
        }
        if (controller.signal.aborted) return;
        if (pagina > corpo.paginacao.totalPaginas) {
          setPagina(corpo.paginacao.totalPaginas);
          return;
        }
        setDados(corpo);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        toast.error(
          error instanceof Error ? error.message : "Erro ao carregar financeiro",
        );
      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false);
        }
      }
    },
    [filtrosAplicados, pagina],
  );

  useEffect(() => {
    void carregar();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [carregar]);

  async function excluir(lancamento: LancamentoFinanceiroDTO) {
    if (!window.confirm(`Excluir o lançamento “${lancamento.descricao}”?`)) return;
    try {
      const resposta = await fetch(`/api/admin/financeiro/${lancamento.id}`, { method: "DELETE" });
      const corpo = await resposta.json();
      if (!resposta.ok) throw new Error(corpo.erro ?? "Não foi possível excluir");
      toast.success("Lançamento excluído");
      await carregar({ sincronizar: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir");
    }
  }

  async function carregarDadosParaExportacao() {
    const params = criarSearchParams(filtrosAplicados);
    params.set("exportar", "todos");
    params.set("sincronizar", "0");
    const resposta = await fetch(`/api/admin/financeiro?${params}`, { cache: "no-store" });
    const corpo = await resposta.json();
    if (!resposta.ok) throw new Error(corpo.erro ?? "Não foi possível preparar o relatório");
    return corpo as FinanceiroResponse;
  }

  async function gerarPdf() {
    setExportando(true);
    try {
      await exportarFinanceiroPdf(await carregarDadosParaExportacao());
      toast.success("Relatório PDF gerado");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível gerar o PDF");
    } finally {
      setExportando(false);
    }
  }

  async function gerarCsv() {
    setExportando(true);
    try {
      exportarFinanceiroCsv(await carregarDadosParaExportacao());
      toast.success("Relatório CSV gerado");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível gerar o CSV");
    } finally {
      setExportando(false);
    }
  }

  async function gerarCsvPorItem() {
    setExportando(true);
    try {
      exportarItensFinanceiroCsv(await carregarDadosParaExportacao());
      toast.success("CSV detalhado por item gerado");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível gerar o CSV por item");
    } finally {
      setExportando(false);
    }
  }

  function aplicarFiltroParcial(parcial: Partial<Filtros>) {
    sincronizarProximoRef.current = false;
    setFiltros((atual) => ({ ...atual, ...parcial }));
    setFiltrosAplicados((atual) => ({ ...atual, ...parcial }));
    setPagina(1);
  }

  function limparFiltros() {
    const limpos = filtrosIniciais();
    sincronizarProximoRef.current = false;
    setFiltros(limpos);
    setFiltrosAplicados(limpos);
    setPagina(1);
  }

  const temFiltrosExtrasAtivos =
    filtros.tipo !== "todos" ||
    filtros.categoria !== "todas" ||
    filtros.categoriaProduto !== "todas" ||
    filtros.tamanho !== "todos" ||
    filtros.item.trim() !== "" ||
    filtros.busca.trim() !== "" ||
    filtrosAplicados.tipo !== "todos" ||
    filtrosAplicados.categoria !== "todas" ||
    filtrosAplicados.categoriaProduto !== "todas" ||
    filtrosAplicados.tamanho !== "todos" ||
    filtrosAplicados.item.trim() !== "" ||
    filtrosAplicados.busca.trim() !== "";

  return (
    <div className="space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-7 text-white shadow-2xl shadow-slate-900/10 md:px-8">
        <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-orange-200">
              <WalletCards className="h-3.5 w-3.5" /> Controle financeiro
            </div>
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">Gestão financeira</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 md:text-base">
              Receitas de pedidos, despesas operacionais e resultado mensal em um único lugar.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={gerarCsv} disabled={!dados || exportando} className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white">
              <FileSpreadsheet /> Excel/CSV
            </Button>
            <Button variant="outline" onClick={gerarCsvPorItem} disabled={!dados || exportando} className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white">
              <FileSpreadsheet /> CSV por item
            </Button>
            <Button variant="outline" onClick={gerarPdf} disabled={!dados || exportando} className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white">
              {exportando ? <Loader2 className="animate-spin" /> : <Download />} PDF
            </Button>
            <Button onClick={() => { setEditando(null); setDialogAberto(true); }} className="bg-orange-500 text-white hover:bg-orange-600">
              <Plus /> Novo lançamento
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            sincronizarProximoRef.current = false;
            setPagina(1);
            setFiltrosAplicados({ ...filtros });
          }}
        >
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <Filtro label="Mês rápido">
              <Input
                type="month"
                value={filtros.mes}
                onChange={(event) => {
                  const mes = event.target.value;
                  const intervalo = intervaloDoMes(mes);
                  setFiltros((atual) => ({
                    ...atual,
                    mes,
                    ...(intervalo ?? {}),
                  }));
                }}
              />
            </Filtro>
            <Filtro label="Data inicial">
              <Input
                type="date"
                value={filtros.inicio}
                onChange={(event) => {
                  const inicio = event.target.value;
                  const mesAtual = filtros.mes ? intervaloDoMes(filtros.mes) : null;
                  setFiltros((atual) => ({
                    ...atual,
                    inicio,
                    mes: mesAtual && mesAtual.inicio === inicio && mesAtual.fim === atual.fim ? atual.mes : "",
                  }));
                }}
              />
            </Filtro>
            <Filtro label="Data final">
              <Input
                type="date"
                value={filtros.fim}
                onChange={(event) => {
                  const fim = event.target.value;
                  const mesAtual = filtros.mes ? intervaloDoMes(filtros.mes) : null;
                  setFiltros((atual) => ({
                    ...atual,
                    fim,
                    mes: mesAtual && mesAtual.inicio === atual.inicio && mesAtual.fim === fim ? atual.mes : "",
                  }));
                }}
              />
            </Filtro>
            <Filtro label="Movimento">
              <select value={filtros.tipo} onChange={(event) => setFiltros({ ...filtros, tipo: event.target.value })} className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-500/30">
                <option value="todos">Todos</option><option value="entrada">Entradas</option><option value="despesa">Despesas</option>
              </select>
            </Filtro>
            <Filtro label="Categoria financeira">
              <select value={filtros.categoria} onChange={(event) => setFiltros({ ...filtros, categoria: event.target.value })} className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-500/30">
                <option value="todas">Todas</option>
                {dados?.categorias.map((categoria) => <option key={categoria} value={categoria}>{categoria}</option>)}
              </select>
            </Filtro>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1fr_0.8fr_1.2fr_1.2fr_auto]">
            <Filtro label="Categoria do produto">
              <select value={filtros.categoriaProduto} onChange={(event) => setFiltros({ ...filtros, categoriaProduto: event.target.value })} className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-500/30">
                <option value="todas">Todas</option>
                {dados?.categoriasProduto.map((categoriaProduto) => (
                  <option key={categoriaProduto} value={categoriaProduto}>{categoriaProduto}</option>
                ))}
                <option value="sem_categoria">Avulso / Outros</option>
              </select>
            </Filtro>
            <Filtro label="Tamanho">
              <select value={filtros.tamanho} onChange={(event) => setFiltros({ ...filtros, tamanho: event.target.value })} className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-500/30">
                <option value="todos">Todos</option>
                {dados?.tamanhosDisponiveis.map((tamanho) => (
                  <option key={tamanho} value={tamanho}>{tamanho}</option>
                ))}
                <option value="sem_tamanho">Sem tamanho</option>
              </select>
            </Filtro>
            <Filtro label="Produto / Sabor">
              <Input
                value={filtros.item}
                onChange={(event) => setFiltros({ ...filtros, item: event.target.value })}
                placeholder="Ex.: Calabresa, Coca-Cola..."
              />
            </Filtro>
            <Filtro label="Pesquisar geral">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input value={filtros.busca} onChange={(event) => setFiltros({ ...filtros, busca: event.target.value })} className="pl-9" placeholder="Descrição, cliente, item..." />
              </div>
            </Filtro>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button
                type="submit"
                disabled={carregando}
                className="min-w-[122px] bg-slate-900 hover:bg-slate-800"
              >
                {carregando ? (
                  <>
                    <Loader2 className="animate-spin" /> Buscando...
                  </>
                ) : (
                  <>
                    <CalendarRange /> Aplicar
                  </>
                )}
              </Button>
              {temFiltrosExtrasAtivos && (
                <Button type="button" variant="outline" onClick={limparFiltros} title="Limpar filtros">
                  <RotateCcw /> Limpar
                </Button>
              )}
            </div>
          </div>
          {carregando && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-800"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-orange-600" />
              <span>Buscando movimentações e itens do período selecionado...</span>
              <span className="ml-auto hidden h-1.5 w-24 overflow-hidden rounded-full bg-orange-200 sm:block">
                <span className="block h-full w-1/2 animate-pulse rounded-full bg-orange-500" />
              </span>
            </div>
          )}
        </form>
      </section>

      {carregando && !dados ? <Carregando /> : dados && (
        <div
          aria-busy={carregando}
          className={`space-y-6 transition-opacity duration-200 ${carregando ? "opacity-60" : "opacity-100"}`}
        >
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi titulo="Entradas" valor={moeda.format(dados.resumo.entradas)} detalhe={`${dados.resumo.pedidos} pedidos registrados`} icone={ArrowUpRight} cor="emerald" />
            <Kpi titulo="Despesas" valor={moeda.format(dados.resumo.despesas)} detalhe="Custos do período" icone={ArrowDownRight} cor="rose" />
            <Kpi titulo="Resultado líquido" valor={moeda.format(dados.resumo.saldo)} detalhe={dados.resumo.saldo >= 0 ? "Saldo positivo" : "Atenção ao caixa"} icone={TrendingUp} cor={dados.resumo.saldo >= 0 ? "blue" : "rose"} />
            <Kpi titulo="Ticket médio" valor={moeda.format(dados.resumo.ticketMedio)} detalhe={`${dados.resumo.lancamentos} movimentações`} icone={ShoppingBag} cor="orange" />
          </section>

          <ResumoItensVendidos
            resumoItens={dados.resumoItens}
            tamanhoAtivo={filtrosAplicados.tamanho}
            categoriaProdutoAtiva={filtrosAplicados.categoriaProduto}
            itemAtivo={filtrosAplicados.item}
            onSelecionarTamanho={(tamanho) => aplicarFiltroParcial({ tamanho })}
            onSelecionarCategoriaProduto={(categoriaProduto) => aplicarFiltroParcial({ categoriaProduto })}
            onSelecionarItem={(item) => aplicarFiltroParcial({ item })}
          />

          <section className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
            <Painel titulo="Fluxo financeiro" subtitulo="Entradas e despesas ao longo do período" legenda>
              <GraficoEvolucao dados={dados.evolucao} />
            </Painel>
            <Painel titulo="Despesas por categoria" subtitulo="Principais destinos do caixa">
              <GraficoCategorias dados={dados.despesasPorCategoria} />
            </Painel>
          </section>

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-black text-slate-900">Livro-caixa</h2>
                  {carregando && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-700">
                      <Loader2 className="h-3 w-3 animate-spin" /> Atualizando...
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500">{dados.lancamentos.length} lançamentos encontrados</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => void carregar({ sincronizar: true })} disabled={carregando}><RefreshCw className={carregando ? "animate-spin" : ""} /> Atualizar</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-4">Data</th><th className="px-4 py-4">Movimento</th><th className="px-4 py-4">Descrição</th><th className="px-4 py-4">Categoria</th><th className="px-4 py-4 text-right">Valor</th><th className="px-6 py-4 text-right">Ações</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {dados.lancamentos.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-600">{formatarData(item.dataCompetencia)}</td>
                      <td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${item.tipo === "entrada" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{item.tipo === "entrada" ? "Entrada" : "Despesa"}</span></td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-800">{item.descricao}</span>
                          <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${item.origem === "pedido" ? "bg-orange-50 text-orange-700" : "bg-slate-100 text-slate-600"}`}>
                            {item.origem === "pedido" ? "Pedido" : "Manual"}
                          </span>
                        </div>
                        {item.itens.length > 0 ? (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.itens.map((linha) => {
                              const subtotalLinha = linha.valorUnitario * linha.quantidade;
                              return (
                                <span
                                  key={linha.id}
                                  className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
                                >
                                  <strong className="font-black text-slate-900">{linha.quantidade}x</strong>
                                  <span>{linha.nome}</span>
                                  {linha.tamanho && (
                                    <span className="rounded bg-orange-100 px-1.5 py-0.2 text-[10px] font-black text-orange-700">
                                      {linha.tamanho}
                                    </span>
                                  )}
                                  {linha.categoriaProduto && (
                                    <span className="text-[10px] text-slate-400">
                                      ({linha.categoriaProduto})
                                    </span>
                                  )}
                                  <span className="font-semibold text-emerald-700">
                                    • {moeda.format(subtotalLinha)}
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="mt-0.5 text-xs text-slate-400">
                            {item.origem === "pedido" ? "Automático" : item.observacoes || "Manual"}
                          </div>
                        )}
                        {item.itens.length > 0 && item.observacoes && (
                          <div className="mt-1 text-xs text-slate-500">{item.observacoes}</div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-600">{item.categoria}</td>
                      <td className={`px-4 py-4 text-right font-black ${item.tipo === "entrada" ? "text-emerald-600" : "text-rose-600"}`}>{item.tipo === "entrada" ? "+" : "-"} {moeda.format(item.valor)}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          {item.origem === "manual" ? (
                            <>
                              <Button variant="ghost" size="icon-sm" title="Editar lançamento" onClick={() => { setEditando(item); setDialogAberto(true); }}><Pencil /></Button>
                              <Button variant="ghost" size="icon-sm" title="Excluir" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => excluir(item)}><Trash2 /></Button>
                            </>
                          ) : item.pedidoId ? (
                            <Link
                              href={`/admin/pedidos/${item.pedidoId}/editar?retorno=financeiro`}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-orange-700 transition hover:bg-orange-50 hover:text-orange-800"
                              title={`Editar pedido #${item.pedidoId}`}
                            >
                              <Pencil className="h-3.5 w-3.5" /> Editar pedido
                            </Link>
                          ) : (
                            <span className="text-xs font-medium text-slate-400">Pedido indisponível</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {dados.lancamentos.length === 0 && <tr><td colSpan={6} className="px-6 py-16 text-center text-slate-500">Nenhuma movimentação encontrada com estes filtros.</td></tr>}
                </tbody>
              </table>
            </div>
            {dados.paginacao.total > 0 && (
              <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
                <p className="text-sm text-slate-500">
                  Exibindo <strong className="text-slate-700">{(dados.paginacao.pagina - 1) * dados.paginacao.porPagina + 1}</strong> a{" "}
                  <strong className="text-slate-700">{Math.min(dados.paginacao.pagina * dados.paginacao.porPagina, dados.paginacao.total)}</strong> de{" "}
                  <strong className="text-slate-700">{dados.paginacao.total}</strong> lançamentos
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPagina((atual) => Math.max(1, atual - 1))} disabled={carregando || dados.paginacao.pagina <= 1}>
                    <ChevronLeft /> Anterior
                  </Button>
                  <span className="min-w-24 text-center text-sm font-bold text-slate-700">
                    {dados.paginacao.pagina} de {dados.paginacao.totalPaginas}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => setPagina((atual) => Math.min(dados.paginacao.totalPaginas, atual + 1))} disabled={carregando || dados.paginacao.pagina >= dados.paginacao.totalPaginas}>
                    Próxima <ChevronRight />
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      <LancamentoDialog
        aberto={dialogAberto}
        lancamento={editando}
        onOpenChange={(aberto) => {
          setDialogAberto(aberto);
          if (!aberto) setEditando(null);
        }}
        onSalvo={(salvo) => {
          sincronizarProximoRef.current = true;
          const incluirData = (atual: Filtros): Filtros => ({
            ...atual,
            tipo: "todos",
            categoria: "todas",
            inicio: atual.inicio <= salvo.dataCompetencia ? atual.inicio : salvo.dataCompetencia,
            fim: atual.fim >= salvo.dataCompetencia ? atual.fim : salvo.dataCompetencia,
          });
          setFiltros(incluirData);
          setFiltrosAplicados(incluirData);
          setPagina(1);
        }}
      />
    </div>
  );
}

function Kpi({ titulo, valor, detalhe, icone: Icone, cor }: { titulo: string; valor: string; detalhe: string; icone: React.ElementType; cor: "emerald" | "rose" | "blue" | "orange" }) {
  const cores = { emerald: "bg-emerald-50 text-emerald-600", rose: "bg-rose-50 text-rose-600", blue: "bg-blue-50 text-blue-600", orange: "bg-orange-50 text-orange-600" };
  return <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{titulo}</p><p className="mt-3 text-2xl font-black tracking-tight text-slate-900">{valor}</p><p className="mt-2 text-xs text-slate-500">{detalhe}</p></div><div className={`rounded-2xl p-3 ${cores[cor]}`}><Icone className="h-5 w-5" /></div></div></article>;
}

function Painel({ titulo, subtitulo, legenda = false, children }: { titulo: string; subtitulo: string; legenda?: boolean; children: React.ReactNode }) {
  return <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"><div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-black text-slate-900">{titulo}</h2><p className="mt-1 text-sm text-slate-500">{subtitulo}</p></div>{legenda && <div className="flex gap-4 text-xs font-semibold text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Entradas</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-rose-500" />Despesas</span></div>}</div>{children}</article>;
}

function Filtro({ label, children }: { label: string; children: React.ReactNode }) { return <label className="space-y-1.5 text-xs font-bold text-slate-500"><span>{label}</span>{children}</label>; }
function Carregando() { return <div className="flex min-h-80 items-center justify-center rounded-3xl bg-white"><Loader2 className="h-8 w-8 animate-spin text-orange-500" /></div>; }
function formatarData(data: string) { return new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR"); }
