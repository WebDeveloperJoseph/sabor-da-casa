"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2, Plus, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ehTaxaEntregaItem } from "@/lib/financeiro-pedido-itens";
import type {
  LancamentoFinanceiroDTO,
  ProdutoFinanceiroDTO,
  TipoLancamento,
} from "@/types/financeiro";

const CATEGORIAS_DESPESA = [
  "Ingredientes",
  "Embalagens",
  "Bebidas e estoque",
  "Funcionários",
  "Aluguel",
  "Energia e água",
  "Marketing",
  "Manutenção",
  "Taxas e impostos",
  "Outras despesas",
];

const CATEGORIAS_ENTRADA = [
  "Vendas",
  "Outras entradas",
  "Aporte",
  "Reembolso",
];

type Formulario = {
  tipo: TipoLancamento;
  descricao: string;
  categoria: string;
  valor: string;
  taxaEntrega: string;
  dataCompetencia: string;
  observacoes: string;
};

type ItemFormulario = {
  chave: string;
  pratoId: number | null;
  nome: string;
  tamanho: string;
  quantidade: string;
  valorUnitario: string;
};

function dataHojeIso() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function categoriaPadrao(tipo: TipoLancamento, categoriaAtual?: string) {
  const categorias = tipo === "entrada" ? CATEGORIAS_ENTRADA : CATEGORIAS_DESPESA;
  if (categoriaAtual && categorias.includes(categoriaAtual)) return categoriaAtual;
  return tipo === "entrada" ? "Vendas" : "Ingredientes";
}

function parseValorMonetario(valor: string) {
  const bruto = valor.trim();
  if (!bruto) return null;

  const normalizado = bruto.includes(",")
    ? bruto.replace(/\./g, "").replace(",", ".")
    : bruto;
  const numero = Number(normalizado);
  if (!Number.isFinite(numero) || numero <= 0) return null;
  return Math.round(numero * 100) / 100;
}

function parseValorNaoNegativo(valor: string): number | null {
  const bruto = valor.trim();
  if (!bruto) return 0;

  const normalizado = bruto.includes(",")
    ? bruto.replace(/\./g, "").replace(",", ".")
    : bruto;
  const numero = Number(normalizado);
  if (!Number.isFinite(numero) || numero < 0) return null;
  return Math.round(numero * 100) / 100;
}

function formularioInicial(lancamento?: LancamentoFinanceiroDTO | null): Formulario {
  const tipo = lancamento?.tipo ?? "despesa";
  let taxaEntrega = "";

  if (lancamento?.tipo === "entrada" && lancamento.itens.length > 0) {
    const itensSemTaxa = lancamento.itens.filter((item) => !ehTaxaEntregaItem(item));
    const itensTaxa = lancamento.itens.filter((item) => ehTaxaEntregaItem(item));
    if (itensSemTaxa.length > 0 && itensTaxa.length > 0) {
      const centavosTaxa = itensTaxa.reduce(
        (total, item) => total + Math.round(item.valorUnitario * 100) * item.quantidade,
        0,
      );
      if (centavosTaxa > 0) {
        taxaEntrega = (centavosTaxa / 100).toFixed(2).replace(".", ",");
      }
    }
  }

  return {
    tipo,
    descricao: lancamento?.descricao ?? "",
    categoria: categoriaPadrao(tipo, lancamento?.categoria),
    valor: lancamento ? String(lancamento.valor).replace(".", ",") : "",
    taxaEntrega,
    dataCompetencia: lancamento?.dataCompetencia ?? dataHojeIso(),
    observacoes: lancamento?.observacoes ?? "",
  };
}

function itensIniciais(lancamento?: LancamentoFinanceiroDTO | null): ItemFormulario[] {
  if (lancamento?.tipo !== "entrada") return [];
  if (lancamento.itens.length > 0) {
    const itensSemTaxa = lancamento.itens.filter((item) => !ehTaxaEntregaItem(item));
    const fonte = itensSemTaxa.length > 0 ? itensSemTaxa : lancamento.itens;
    return fonte.map((item) => ({
      chave: String(item.id),
      pratoId: item.pratoId,
      nome: item.nome,
      tamanho: item.tamanho ?? "",
      quantidade: String(item.quantidade),
      valorUnitario: String(item.valorUnitario).replace(".", ","),
    }));
  }
  return [{
    chave: `legado-${lancamento.id}`,
    pratoId: null,
    nome: lancamento.descricao,
    tamanho: "",
    quantidade: "1",
    valorUnitario: String(lancamento.valor).replace(".", ","),
  }];
}

function novaLinha(): ItemFormulario {
  return {
    chave: `novo-${Date.now()}-${Math.random()}`,
    pratoId: null,
    nome: "",
    tamanho: "",
    quantidade: "1",
    valorUnitario: "",
  };
}

function precoDoItem(item: ItemFormulario, cardapio: ProdutoFinanceiroDTO[]) {
  if (item.pratoId == null) return parseValorMonetario(item.valorUnitario) ?? 0;
  const prato = cardapio.find((opcao) => opcao.id === item.pratoId);
  if (!prato) return parseValorMonetario(item.valorUnitario) ?? 0;
  return item.tamanho
    ? prato.tamanhos.find((opcao) => opcao.tamanho === item.tamanho)?.preco
        ?? parseValorMonetario(item.valorUnitario)
        ?? 0
    : prato.preco;
}

type LancamentoDialogProps = {
  aberto: boolean;
  lancamento?: LancamentoFinanceiroDTO | null;
  onOpenChange: (aberto: boolean) => void;
  onSalvo: (salvo: { dataCompetencia: string }) => void;
};

export function LancamentoDialog({
  aberto,
  lancamento,
  onOpenChange,
  onSalvo,
}: LancamentoDialogProps) {
  const [form, setForm] = useState<Formulario>(() => formularioInicial(lancamento));
  const [itens, setItens] = useState<ItemFormulario[]>(() => itensIniciais(lancamento));
  const [cardapio, setCardapio] = useState<ProdutoFinanceiroDTO[]>([]);
  const [carregandoCardapio, setCarregandoCardapio] = useState(false);
  const [erroCardapio, setErroCardapio] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (aberto) {
      setForm(formularioInicial(lancamento));
      setItens(itensIniciais(lancamento));
      setErro("");
    }
  }, [aberto, lancamento]);

  useEffect(() => {
    if (!aberto) return;
    let cancelado = false;
    setCarregandoCardapio(true);
    setErroCardapio("");

    void fetch("/api/admin/financeiro/cardapio", { cache: "no-store" })
      .then(async (resposta) => {
        const corpo = await resposta.json();
        if (!resposta.ok) {
          throw new Error(corpo.erro ?? "Não foi possível carregar o cardápio");
        }
        return corpo as ProdutoFinanceiroDTO[];
      })
      .then((pratos) => {
        if (!cancelado) setCardapio(pratos);
      })
      .catch((error: unknown) => {
        if (cancelado) return;
        setErroCardapio(error instanceof Error ? error.message : "Erro ao carregar cardápio");
      })
      .finally(() => {
        if (!cancelado) setCarregandoCardapio(false);
      });

    return () => {
      cancelado = true;
    };
  }, [aberto]);

  function alterarTipo(tipo: TipoLancamento) {
    setForm((atual) => ({
      ...atual,
      tipo,
      categoria: categoriaPadrao(tipo, atual.categoria),
      descricao: tipo === "entrada" && !atual.descricao ? "Venda avulsa" : atual.descricao,
    }));
    if (tipo === "entrada" && itens.length === 0) setItens([novaLinha()]);
  }

  function selecionarPrato(chave: string, valor: string) {
    const prato = cardapio.find((opcao) => String(opcao.id) === valor);
    setItens((atuais) =>
      atuais.map((item) =>
        item.chave === chave
          ? {
              ...item,
              pratoId: prato?.id ?? null,
              nome: prato?.nome ?? "",
              tamanho: prato?.tamanhos[0]?.tamanho ?? "",
              valorUnitario: prato ? String(precoDoItem({
                ...item,
                pratoId: prato.id,
                tamanho: prato.tamanhos[0]?.tamanho ?? "",
              }, [prato])).replace(".", ",") : "",
            }
          : item,
      ),
    );
  }

  const totalItensCentavos = itens.reduce((total, item) => {
    const quantidade = Number(item.quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1) return total;
    return total + Math.round(precoDoItem(item, cardapio) * 100) * quantidade;
  }, 0);
  const taxaEntregaNumerica = parseValorNaoNegativo(form.taxaEntrega);
  const taxaEntregaCentavos = Math.round((taxaEntregaNumerica ?? 0) * 100);
  const totalEntradaCentavos = totalItensCentavos + taxaEntregaCentavos;

  async function salvar(event: React.FormEvent) {
    event.preventDefault();
    setErro("");

    const descricao = form.descricao.trim();
    const categoria = form.categoria.trim();
    const valor = form.tipo === "entrada"
      ? totalEntradaCentavos / 100
      : parseValorMonetario(form.valor);

    if (descricao.length < 2) {
      setErro("Informe uma descrição com pelo menos 2 caracteres.");
      return;
    }
    if (categoria.length < 2) {
      setErro("Informe a categoria do lançamento.");
      return;
    }
    if (form.tipo === "entrada" && taxaEntregaNumerica === null) {
      setErro("Informe uma taxa de entrega válida (ou deixe vazio). Ex.: 5,00");
      return;
    }
    if (valor == null || valor <= 0) {
      setErro("Informe um valor válido maior que zero. Ex.: 150,00");
      return;
    }
    if (form.tipo === "entrada") {
      if (itens.length === 0) {
        setErro("Adicione pelo menos um item à entrada.");
        return;
      }
      for (const item of itens) {
        const quantidade = Number(item.quantidade);
        if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 999) {
          setErro("Informe uma quantidade válida para cada item.");
          return;
        }
        if (item.pratoId == null) {
          if (item.nome.trim().length < 2) {
            setErro("Informe o nome de cada item personalizado.");
            return;
          }
          if (parseValorMonetario(item.valorUnitario) == null) {
            setErro(`Informe um valor válido para ${item.nome || "o item personalizado"}.`);
            return;
          }
        } else if (precoDoItem(item, cardapio) <= 0) {
          setErro("Selecione um tamanho com preço válido para cada prato.");
          return;
        }
      }
    }
    if (!form.dataCompetencia) {
      setErro("Informe a data de competência.");
      return;
    }

    setSalvando(true);
    try {
      const url = lancamento
        ? `/api/admin/financeiro/${lancamento.id}`
        : "/api/admin/financeiro";
      const resposta = await fetch(url, {
        method: lancamento ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          tipo: form.tipo,
          descricao,
          categoria,
          valor,
          dataCompetencia: form.dataCompetencia,
          observacoes: form.observacoes.trim() || null,
          ...(form.tipo === "entrada"
            ? {
                taxaEntrega: taxaEntregaNumerica ?? 0,
                itens: itens.map((item) =>
                  item.pratoId != null
                    ? {
                        origemItem: "cardapio",
                        pratoId: item.pratoId,
                        tamanho: item.tamanho || null,
                        quantidade: Number(item.quantidade),
                      }
                    : {
                        origemItem: "avulso",
                        nome: item.nome.trim(),
                        quantidade: Number(item.quantidade),
                        valorUnitario: parseValorMonetario(item.valorUnitario),
                      },
                ),
              }
            : {}),
        }),
      });

      let corpo: { erro?: string } = {};
      try {
        corpo = await resposta.json();
      } catch {
        throw new Error("Não foi possível salvar o lançamento");
      }
      if (!resposta.ok) throw new Error(corpo.erro ?? "Não foi possível salvar");

      toast.success(lancamento ? "Lançamento atualizado" : "Lançamento adicionado");
      onOpenChange(false);
      onSalvo({ dataCompetencia: form.dataCompetencia });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : "Erro ao salvar lançamento";
      setErro(mensagem);
      toast.error(mensagem);
    } finally {
      setSalvando(false);
    }
  }

  const categorias = form.tipo === "entrada" ? CATEGORIAS_ENTRADA : CATEGORIAS_DESPESA;
  const moeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-0 p-0 sm:max-w-xl">
        <div className="bg-linear-to-r from-slate-950 via-slate-900 to-orange-950 px-7 py-6 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl">{lancamento ? "Editar lançamento" : "Novo lançamento"}</DialogTitle>
            <DialogDescription className="text-slate-300">
              Registre uma entrada avulsa ou uma despesa operacional.
            </DialogDescription>
          </DialogHeader>
        </div>
        <form noValidate onSubmit={salvar} className="space-y-5 px-7 pb-7">
          <div className="grid grid-cols-2 gap-3">
            {(["despesa", "entrada"] as const).map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => alterarTipo(tipo)}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  form.tipo === tipo
                    ? tipo === "entrada"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {tipo === "entrada" ? "Entrada" : "Despesa"}
              </button>
            ))}
          </div>
          <Campo label="Descrição">
            <Input
              required
              minLength={2}
              maxLength={200}
              value={form.descricao}
              onChange={(event) => setForm({ ...form, descricao: event.target.value })}
              placeholder={form.tipo === "entrada" ? "Ex.: Recebimento avulso" : "Ex.: Compra semanal de mussarela"}
            />
          </Campo>
          {form.tipo === "entrada" && (
            <section className="space-y-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">Itens da entrada</h3>
                  <p className="text-xs text-slate-500">
                    Escolha pratos do cardápio ou informe itens personalizados.
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-emerald-700">
                  Total: {moeda(totalEntradaCentavos / 100)}
                </span>
              </div>
              {erroCardapio && (
                <p role="status" className="text-sm text-amber-700">
                  {erroCardapio} Você ainda pode lançar itens personalizados.
                </p>
              )}
              {carregandoCardapio && (
                <p className="flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" /> Carregando cardápio...
                </p>
              )}
              <div className="space-y-3">
                {itens.map((item) => {
                  const prato = cardapio.find((opcao) => opcao.id === item.pratoId);
                  const quantidade = Number(item.quantidade) || 0;
                  const subtotal = precoDoItem(item, cardapio) * quantidade;
                  return (
                    <div
                      key={item.chave}
                      className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_90px_minmax(110px,0.7fr)_auto]"
                    >
                      <div className="space-y-2">
                        <label className="block space-y-1 text-xs font-semibold text-slate-600">
                          <span>Produto</span>
                          <select
                            value={item.pratoId == null ? "" : String(item.pratoId)}
                            onChange={(event) => selecionarPrato(item.chave, event.target.value)}
                            className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30"
                          >
                            <option value="">Item personalizado</option>
                            {item.pratoId != null && !prato && (
                              <option value={item.pratoId}>{item.nome} (inativo)</option>
                            )}
                            {cardapio.map((opcao) => (
                              <option key={opcao.id} value={opcao.id}>
                                {opcao.nome}
                              </option>
                            ))}
                          </select>
                        </label>
                        {item.pratoId == null ? (
                          <Input
                            required
                            maxLength={200}
                            aria-label="Nome do item personalizado"
                            value={item.nome}
                            onChange={(event) => setItens((atuais) => atuais.map((linha) =>
                              linha.chave === item.chave ? { ...linha, nome: event.target.value } : linha,
                            ))}
                            placeholder="Nome do item"
                          />
                        ) : prato && prato.tamanhos.length > 0 ? (
                          <label className="block space-y-1 text-xs font-semibold text-slate-600">
                            <span>Tamanho</span>
                            <select
                              value={item.tamanho}
                              onChange={(event) => setItens((atuais) => atuais.map((linha) =>
                                linha.chave === item.chave ? { ...linha, tamanho: event.target.value } : linha,
                              ))}
                              className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30"
                            >
                              {prato.tamanhos.map((tamanho) => (
                                <option key={tamanho.tamanho} value={tamanho.tamanho}>
                                  {tamanho.tamanho} — {moeda(tamanho.preco)}
                                </option>
                              ))}
                            </select>
                          </label>
                        ) : null}
                      </div>
                      <label className="block space-y-1 text-xs font-semibold text-slate-600">
                        <span>Qtd.</span>
                        <Input
                          required
                          type="number"
                          min="1"
                          max="999"
                          step="1"
                          value={item.quantidade}
                          onChange={(event) => setItens((atuais) => atuais.map((linha) =>
                            linha.chave === item.chave ? { ...linha, quantidade: event.target.value } : linha,
                          ))}
                        />
                      </label>
                      <div className="space-y-1 text-xs font-semibold text-slate-600">
                        {item.pratoId == null ? (
                          <label className="block space-y-1">
                            <span>Valor unitário</span>
                            <Input
                              required
                              inputMode="decimal"
                              value={item.valorUnitario}
                              onChange={(event) => setItens((atuais) => atuais.map((linha) =>
                                linha.chave === item.chave ? { ...linha, valorUnitario: event.target.value } : linha,
                              ))}
                              placeholder="0,00"
                            />
                            <span className="block text-xs font-medium text-slate-500">
                              Subtotal: {moeda(subtotal)}
                            </span>
                          </label>
                        ) : (
                          <div className="space-y-2 pt-1">
                            <span className="block">Valor unitário</span>
                            <span className="block text-sm font-bold text-slate-800">
                              {moeda(precoDoItem(item, cardapio))}
                            </span>
                            <span className="block text-xs text-slate-500">
                              Subtotal: {moeda(subtotal)}
                            </span>
                          </div>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remover ${item.nome || "item"}`}
                        title="Remover item"
                        disabled={itens.length === 1}
                        onClick={() => setItens((atuais) => atuais.filter((linha) => linha.chave !== item.chave))}
                        className="mt-5 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  );
                })}
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => setItens((atuais) => [...atuais, novaLinha()])}
                disabled={itens.length >= 20}
                className="border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
              >
                <Plus /> Adicionar item
              </Button>
              <div className="rounded-xl border border-orange-200 bg-white p-3">
                <label className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <Truck className="h-4 w-4 text-orange-500" />
                    Taxa do entregador / entrega (R$)
                  </span>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={form.taxaEntrega}
                    onChange={(event) =>
                      setForm({ ...form, taxaEntrega: event.target.value })
                    }
                    placeholder="0,00"
                    className="sm:w-36"
                  />
                </label>
                <p className="mt-1.5 text-xs text-slate-500">
                  Opcional — somada ao total da entrada e contabilizada separadamente nas entregas.
                </p>
              </div>
            </section>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo label="Categoria">
              <Input
                required
                list="categorias-financeiras"
                value={form.categoria}
                onChange={(event) => setForm({ ...form, categoria: event.target.value })}
              />
              <datalist id="categorias-financeiras">
                {categorias.map((categoria) => <option key={categoria} value={categoria} />)}
              </datalist>
            </Campo>
            {form.tipo === "entrada" ? (
              <div className="space-y-1.5 text-sm font-semibold text-slate-700">
                <span className="block">Valor total (R$)</span>
                <div className="flex h-9 items-center rounded-md border border-emerald-200 bg-emerald-50 px-3 font-bold text-emerald-800">
                  {moeda(totalEntradaCentavos / 100)}
                </div>
                {taxaEntregaCentavos > 0 && (
                  <p className="text-xs font-medium text-slate-500">
                    Itens: {moeda(totalItensCentavos / 100)} + Entrega: {moeda(taxaEntregaCentavos / 100)}
                  </p>
                )}
              </div>
            ) : (
              <Campo label="Valor (R$)">
                <Input
                  required
                  type="text"
                  inputMode="decimal"
                  value={form.valor}
                  onChange={(event) => setForm({ ...form, valor: event.target.value })}
                  placeholder="0,00"
                />
              </Campo>
            )}
          </div>
          <Campo label="Data de competência">
            <Input required type="date" value={form.dataCompetencia} onChange={(event) => setForm({ ...form, dataCompetencia: event.target.value })} />
          </Campo>
          <Campo label="Observações (opcional)">
            <Textarea rows={3} maxLength={1000} value={form.observacoes} onChange={(event) => setForm({ ...form, observacoes: event.target.value })} placeholder="Fornecedor, forma de pagamento ou referência..." />
          </Campo>
          {erro && (
            <div role="alert" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {erro}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={salvando} className="bg-orange-600 hover:bg-orange-700">
              {salvando && <Loader2 className="animate-spin" />}
              {salvando ? "Salvando..." : "Salvar lançamento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2 text-sm font-semibold text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}
