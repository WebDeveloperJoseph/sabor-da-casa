"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getPublicPizzaImage } from "@/lib/publicImages";
import {
  GiftBoxIllustration,
  PizzaSliceIcon,
  SodaCupIcon,
} from "./FestiveDecorations";

const CIDADES_ENTREGA = {
  nova_floresta_pb: { nome: "Nova Floresta - PB", taxa: 2 },
  jacana_rn: { nome: "Jaçanã - RN", taxa: 5 },
} as const;

function GoogleGIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function PixDiamondIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2.2 16.2 6.4a2.2 2.2 0 0 1 0 3.1L14.5 11.2a2.2 2.2 0 0 1-3.1 0L9.7 9.5a2.2 2.2 0 0 1 0-3.1L12 2.2Z"
        fill="#32BCAD"
      />
      <path
        d="M12 21.8 7.8 17.6a2.2 2.2 0 0 1 0-3.1l1.7-1.7a2.2 2.2 0 0 1 3.1 0l1.7 1.7a2.2 2.2 0 0 1 0 3.1L12 21.8Z"
        fill="#32BCAD"
      />
      <path
        d="M2.2 12 6.4 7.8a2.2 2.2 0 0 1 3.1 0l1.7 1.7a2.2 2.2 0 0 1 0 3.1l-1.7 1.7a2.2 2.2 0 0 1-3.1 0L2.2 12Z"
        fill="#27A89A"
      />
      <path
        d="M21.8 12 17.6 16.2a2.2 2.2 0 0 1-3.1 0l-1.7-1.7a2.2 2.2 0 0 1 0-3.1l1.7-1.7a2.2 2.2 0 0 1 3.1 0L21.8 12Z"
        fill="#27A89A"
      />
    </svg>
  );
}

function CardPayIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2.5" fill="#f5d57a" stroke="#b98520" strokeWidth="1.2" />
      <rect x="2" y="8.5" width="20" height="3" fill="#4e3828" />
      <rect x="5" y="13.5" width="5" height="2" rx="0.8" fill="#b98520" />
    </svg>
  );
}

function CashPayIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="2" fill="#86d39a" stroke="#2f854a" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="3" fill="#e8f8ed" stroke="#2f854a" strokeWidth="1.1" />
      <circle cx="5.5" cy="12" r="1" fill="#2f854a" />
      <circle cx="18.5" cy="12" r="1" fill="#2f854a" />
    </svg>
  );
}

function formatarMoeda(valor: number) {
  return `R$ ${Number(valor || 0)
    .toFixed(2)
    .replace(".", ",")}`;
}

export function CartDialog() {
  const {
    items,
    add,
    updateQty,
    updateObs,
    remove,
    subtotal,
    clear,
    settings,
    upsellBebidas,
    pratoImagens,
    lastAddTick,
  } = useCart();
  const [open, setOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [lastOrder, setLastOrder] = useState<null | {
    id: number | null;
    dailyNumber?: number | null;
    nome: string;
    telefone?: string;
    total: string;
    itens: string;
  }>(null);
  const [nomeCliente, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [cidadeEntrega, setCidadeEntrega] = useState<
    keyof typeof CIDADES_ENTREGA | ""
  >("");
  const [observacoes, setObs] = useState("");
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState<"dinheiro" | "cartao" | "pix" | "">(
    "pix",
  );
  const [troco, setTroco] = useState("");

  // Cadastro rápido de cliente (opcional para visitantes)
  const [salvarDados, setSalvarDados] = useState(false);
  const [email, setEmail] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [checandoCliente, setChecandoCliente] = useState(false);
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [isGoogleLoggedIn, setIsGoogleLoggedIn] = useState(false);
  const [googleFirstName, setGoogleFirstName] = useState("");
  const [cartPulse, setCartPulse] = useState(false);

  const handleFormFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.getAttribute("role") === "combobox"
      )
    ) {
      return;
    }

    window.setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 120);
  };

  useEffect(() => {
    if (!lastAddTick) return;
    setCartPulse(true);
    const timer = window.setTimeout(() => setCartPulse(false), 280);
    return () => window.clearTimeout(timer);
  }, [lastAddTick]);

  // Preenche automaticamente dados do cliente conectado via Google
  useEffect(() => {
    if (!open) return;
    let ativo = true;
    fetch("/api/cliente/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ativo || !data?.authenticated) return;
        setIsGoogleLoggedIn(true);
        const nomeConta = data.cliente?.nome || data.user?.nome || "";
        const emailConta = data.cliente?.email || data.user?.email || "";
        const foneConta = data.cliente?.telefone || "";
        const enderecoConta = data.cliente?.endereco || "";
        const cidadeConta = String(data.cliente?.cidade || "").toLowerCase();

        if (nomeConta) {
          const partes = nomeConta.trim().split(/\s+/);
          setGoogleFirstName(partes.slice(0, 2).join(" "));
        }
        if (data.cliente?.id) {
          setClienteId((prev) => prev ?? data.cliente.id);
        }
        if (nomeConta) {
          setNome((prev) => (prev.trim() ? prev : nomeConta));
        }
        if (emailConta) {
          setEmail((prev) => (prev.trim() ? prev : emailConta));
        }
        if (foneConta) {
          setTelefone((prev) => (prev.trim() ? prev : foneConta));
        }
        if (enderecoConta) {
          setEndereco((prev) => (prev.trim() ? prev : enderecoConta));
        }
        if (cidadeConta.includes("nova floresta")) {
          setCidadeEntrega((prev) => prev || "nova_floresta_pb");
        } else if (
          cidadeConta.includes("jaçan") ||
          cidadeConta.includes("jacan")
        ) {
          setCidadeEntrega((prev) => prev || "jacana_rn");
        }
      })
      .catch(() => {
        // Segue silenciosamente como visitante
      });
    return () => {
      ativo = false;
    };
  }, [open]);

  const taxaEntregaCidade = cidadeEntrega
    ? CIDADES_ENTREGA[cidadeEntrega].taxa
    : 0;
  const totalComEntrega = subtotal + taxaEntregaCidade;

  const minOk = subtotal >= Number(settings.pedidoMinimo || 0);
  const itemCount = items.reduce((acc, item) => acc + item.quantidade, 0);

  // Sugestão real de bebida para o banner "Complete sua ceia" (só exibe se ainda não estiver no carrinho)
  const sugestaoUpsell = useMemo(() => {
    if (!upsellBebidas || upsellBebidas.length === 0) return null;
    const idsNoCarrinho = new Set(items.map((i) => i.pratoId));
    const preferida =
      upsellBebidas.find(
        (b) =>
          !idsNoCarrinho.has(b.id) &&
          /guaran|coca|refri|2l/i.test(b.nome),
      ) || upsellBebidas.find((b) => !idsNoCarrinho.has(b.id));
    return preferida ?? null;
  }, [upsellBebidas, items]);

  const waLink = lastOrder
    ? `https://wa.me/5583996444542?text=${encodeURIComponent(
        `Olá, acabei de fazer um pedido no Sabor da Casa.
Nome: ${lastOrder.nome}
Telefone: ${lastOrder.telefone || "-"}
Itens: ${lastOrder.itens}
Total: R$ ${lastOrder.total}
Obrigado!`,
      )}`
    : "https://wa.me/5583996444542";

  async function checkAndPrefillByPhone() {
    const fone = telefone.trim();
    if (!fone || fone.replace(/\D/g, "").length < 8) return;
    try {
      setChecandoCliente(true);
      const res = await fetch(
        `/api/clientes?busca=${encodeURIComponent(fone)}`,
      );
      if (!res.ok) return;
      const lista = await res.json();
      if (Array.isArray(lista) && lista.length > 0) {
        const typed = lista as Array<{
          id?: number;
          telefone?: string;
          nome?: string;
          email?: string;
          endereco?: string;
        }>;
        const exato = typed.find((c) => c.telefone === fone) || typed[0];
        if (exato) {
          if (exato.id && !isGoogleLoggedIn) setClienteId(exato.id);
          if (exato.nome && !nomeCliente) setNome(exato.nome);
          if (exato.email && !email) setEmail(exato.email);
          if (exato.endereco && !endereco) setEndereco(exato.endereco);
        }
      }
    } catch (err) {
      console.warn("Falha ao buscar cliente por telefone", err);
    } finally {
      setChecandoCliente(false);
    }
  }

  async function finalizarPedido() {
    try {
      if (!settings.aceitarPedidos) {
        toast.error("Pedidos estão temporariamente pausados.");
        return;
      }
      if (items.length === 0) {
        toast.error("Seu carrinho está vazio.");
        return;
      }
      if (!minOk) {
        toast.error(
          `Pedido mínimo: ${formatarMoeda(Number(settings.pedidoMinimo))}`,
        );
        return;
      }
      const nomeTrim = nomeCliente.trim();
      if (!nomeTrim) {
        toast.error("Informe seu nome completo");
        return;
      }
      if (nomeTrim.length < 3) {
        toast.error("Nome deve ter no mínimo 3 caracteres");
        return;
      }

      const telefoneTrim = telefone.trim();
      if (!telefoneTrim) {
        toast.error("Informe seu WhatsApp / Telefone");
        return;
      }

      const apenasNumeros = telefoneTrim.replace(/\D/g, "");
      if (apenasNumeros.length < 8) {
        toast.error("Telefone deve ter pelo menos 8 dígitos");
        return;
      }
      if (apenasNumeros.length > 15) {
        toast.error("Telefone muito longo (máximo 15 dígitos)");
        return;
      }

      const enderecoTrim = endereco.trim();
      if (!enderecoTrim) {
        toast.error("Informe seu endereço de entrega");
        return;
      }
      if (enderecoTrim.length < 5) {
        toast.error("Endereço deve ter pelo menos 5 caracteres");
        return;
      }

      if (!cidadeEntrega) {
        toast.error("Selecione a cidade para calcular a taxa de entrega");
        return;
      }

      if (!payment) {
        toast.error("Selecione a forma de pagamento");
        return;
      }

      if (payment === "dinheiro" && troco) {
        const valorTroco = Number(troco);
        if (isNaN(valorTroco) || valorTroco <= totalComEntrega) {
          toast.error("Valor do troco deve ser maior que o total do pedido");
          return;
        }
      }

      setLoading(true);

      let cid: number | null = clienteId;
      if (salvarDados && !isGoogleLoggedIn && nomeTrim && telefoneTrim) {
        try {
          const resp = await fetch("/api/clientes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              nome: nomeTrim,
              telefone: telefoneTrim,
              email: email.trim() || null,
              dataNascimento: nascimento || null,
              endereco: enderecoTrim || null,
              aceitaWhatsApp: true,
              aceitaEmail: !!email,
              aceitaPromocoes: true,
            }),
          });
          const d = await resp.json();
          if (resp.status === 201 && d?.id) {
            cid = d.id;
            setClienteId(d.id);
          } else if (resp.status === 409 && d?.clienteId) {
            cid = d.clienteId;
            setClienteId(d.clienteId);
          }
        } catch (err) {
          console.warn(
            "Não foi possível salvar o cliente agora, seguindo sem cadastro.",
            err,
          );
        }
      }

      const obsComPagamento = [
        observacoes?.trim() || "",
        cidadeEntrega ? `Cidade: ${CIDADES_ENTREGA[cidadeEntrega].nome}` : "",
        `Taxa de entrega: ${formatarMoeda(taxaEntregaCidade)}`,
        payment ? `Pagamento: ${payment.toUpperCase()}` : "",
        payment === "dinheiro" && troco
          ? `Troco para ${formatarMoeda(Number(troco))}`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomeCliente: nomeTrim,
          telefone: telefoneTrim,
          endereco: enderecoTrim,
          cidade: CIDADES_ENTREGA[cidadeEntrega].nome,
          taxaEntrega: taxaEntregaCidade,
          observacoes: obsComPagamento,
          clienteId: cid ?? undefined,
          itens: items.map((i) => ({
            pratoId: i.pratoId,
            quantidade: i.quantidade,
            observacoes: i.observacoes,
            tamanho: i.tamanho,
            adicionais: i.adicionais,
            bordaId: i.bordaId,
            bordaNome: i.bordaNome,
            bordaPreco: i.bordaPreco,
            ...(i.pratoId === 999 ? { nome: i.nome, preco: i.preco } : {}),
          })),
        }),
      });
      const body = await res.json();

      if (!res.ok) {
        const detalhes: unknown = body?.detalhes;
        if (detalhes && typeof detalhes === "object" && detalhes !== null) {
          try {
            type ZodErrorShape = {
              fieldErrors?: Record<string, string[] | undefined>;
            };
            const fieldErrors = (detalhes as ZodErrorShape).fieldErrors;
            if (fieldErrors) {
              const mensagens = Object.values(fieldErrors)
                .flat()
                .filter(Boolean) as string[];
              if (mensagens.length > 0) {
                toast.error(mensagens[0]);
                throw new Error(mensagens[0]);
              }
            }
          } catch {
            // ignora se estrutura inesperada
          }
        }
        const msg = body?.erro || "Erro ao finalizar pedido";
        toast.error(msg);
        throw new Error(msg);
      }

      const itensResumo = items
        .map((i) => `${i.quantidade}x ${i.nome}`)
        .join(" | ");

      setLastOrder({
        id: body.id ?? null,
        dailyNumber: body.dailyNumber ?? null,
        nome: nomeTrim,
        telefone: telefoneTrim,
        total: totalComEntrega.toFixed(2).replace(".", ","),
        itens: itensResumo,
      });

      toast.success("Pedido recebido com sucesso!");
      clear();
      setOpen(false);
      setShowConfirm(true);
      setObs("");
      setTroco("");
      setSalvarDados(false);
      if (!isGoogleLoggedIn) {
        setNome("");
        setTelefone("");
        setEndereco("");
        setCidadeEntrega("");
        setEmail("");
        setNascimento("");
        setClienteId(null);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao finalizar pedido";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Botões fixos desktop no canto inferior direito */}
      <div className="fixed bottom-4 right-4 z-50 hidden flex-col gap-2 sm:bottom-6 sm:right-6 sm:flex sm:gap-3">
        <Link href="/meus-pedidos">
          <Button className="w-full cursor-pointer gap-2 rounded-xl bg-[#9e0c14] px-4 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-[#820910]">
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            <span>Meus Pedidos</span>
          </Button>
        </Link>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className={`cursor-pointer gap-2 rounded-xl bg-linear-to-b from-[#d21a23] to-[#a60e16] px-4 py-2.5 text-sm font-bold text-white shadow-lg hover:brightness-105 ${cartPulse ? "anim-soft-bounce" : ""}`}
            >
              <ShoppingCart
                className={`h-5 w-5 ${cartPulse ? "anim-soft-bounce" : ""}`}
              />
              <span>Carrinho ({itemCount})</span>
            </Button>
          </DialogTrigger>

          <DialogContent
            showCloseButton={false}
            onFocusCapture={handleFormFocus}
            className="flex h-dvh w-screen max-w-none flex-col gap-0 overflow-hidden rounded-none border-0 bg-[#faf4e8] p-0 shadow-2xl sm:h-[92vh] sm:max-h-[860px] sm:w-[95vw] sm:max-w-[540px] sm:rounded-3xl sm:border sm:border-[#e6d5bc]"
          >
            {/* 1. Cabeçalho Natalino Vermelho */}
            <div className="relative shrink-0 overflow-hidden bg-linear-to-b from-[#8c0a11] via-[#a31018] to-[#840910] px-4 pb-3.5 pt-8 text-white sm:px-5 sm:pt-10">
              {/* Guirlanda natalina */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center"
                aria-hidden="true"
              >
                <Image
                  src="/img/natal/guirlanda-topo.webp"
                  alt=""
                  width={1024}
                  height={173}
                  sizes="540px"
                  className="h-auto w-full select-none object-contain object-top drop-shadow"
                />
              </div>

              {/* Flocos sutis nos cantos inferiores */}
              <Image
                src="/img/natal/floco-neve.webp"
                alt=""
                width={148}
                height={169}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -left-2 h-14 w-auto opacity-20"
              />
              <Image
                src="/img/natal/floco-neve.webp"
                alt=""
                width={148}
                height={169}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-2 h-16 w-auto opacity-20"
              />

              {/* Barra superior: Voltar & Fechar */}
              <div className="relative z-20 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-black/15 px-2.5 py-1 text-xs font-semibold text-white/95 backdrop-blur-xs transition hover:bg-black/25"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Voltar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar carrinho"
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/20 text-white transition hover:bg-black/35"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Logo central + gorro + subtítulo */}
              <div className="relative z-20 -mt-1 text-center">
                <DialogTitle className="font-festive relative inline-flex items-center justify-center text-[24px] font-bold leading-none tracking-tight text-white drop-shadow sm:text-[26px]">
                  <Image
                    src="/img/natal/gorro-natal.webp"
                    alt=""
                    width={344}
                    height={262}
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-4 -top-3.5 h-auto w-9 -rotate-12 select-none drop-shadow"
                  />
                  <span>Sabor da Casa</span>
                  <Image
                    src="/img/natal/brilhos-dourados.webp"
                    alt=""
                    width={212}
                    height={205}
                    aria-hidden="true"
                    className="pointer-events-none ml-1 h-4 w-auto opacity-90"
                  />
                </DialogTitle>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.38em] text-[#f7d478]">
                  PIZZARIA
                </p>
                <p className="mt-1.5 inline-flex items-center justify-center gap-1 text-[11px] font-medium text-[#fde8d2]/95 sm:text-xs">
                  <span>
                    Meu Pedido • Confira seus itens e finalize seu pedido de
                    Natal
                  </span>
                  <Image
                    src="/img/natal/brilhos-dourados.webp"
                    alt=""
                    width={212}
                    height={205}
                    aria-hidden="true"
                    className="inline-block h-3.5 w-auto"
                  />
                </p>
              </div>

              {/* Linha dourada metálica na base do topo */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-linear-to-r from-[#b8862d] via-[#fae39c] to-[#b8862d]" />
            </div>

            {/* 2. Corpo Rolável em Creme Quente */}
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain bg-[#faf4e8] px-4 py-4 sm:px-5 sm:py-5">
              {/* Itens do Pedido */}
              <section className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#241312] sm:text-base">
                  <span>Itens do Pedido</span>
                  <PizzaSliceIcon className="h-4.5 w-4.5" />
                </h3>

                {items.length === 0 ? (
                  <div className="rounded-2xl border border-[#eadbc4] bg-white px-4 py-8 text-center shadow-2xs">
                    <p className="text-sm font-semibold text-[#6e5d55]">
                      Seu carrinho está vazio.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="mt-3 cursor-pointer rounded-xl bg-[#b3121a] px-4 py-2 text-xs font-bold text-white"
                    >
                      Explorar cardápio
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {items.map((item, index) => {
                      const chave =
                        item.uid ||
                        `${item.pratoId}-${item.tamanho || ""}-${index}`;
                      const thumbSrc =
                        item.imagem ||
                        pratoImagens[item.pratoId] ||
                        getPublicPizzaImage(item.nome) ||
                        null;
                      const ehBebida =
                        /coca|guaran|fanta|sprite|pepsi|suco|agua|água|refri|lata|litro|2l|1l|600ml|bebida/i.test(
                          item.nome,
                        );
                      const fatiasLabel =
                        item.tamanho === "P"
                          ? "4 fatias"
                          : item.tamanho === "M"
                            ? "6 fatias"
                            : item.tamanho === "G"
                              ? "8 fatias"
                              : null;

                      return (
                        <div
                          key={chave}
                          className="rounded-2xl border border-[#eadac3] bg-white p-3 shadow-[0_4px_14px_rgba(78,36,16,0.06)]"
                        >
                          <div className="flex items-start gap-3">
                            {/* Miniatura do item */}
                            <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#f0e3cf] bg-[#fff5e6]">
                              {thumbSrc ? (
                                <img
                                  src={thumbSrc}
                                  alt={item.nome}
                                  className="h-full w-full object-cover"
                                />
                              ) : ehBebida ? (
                                <SodaCupIcon className="h-10 w-10" />
                              ) : (
                                <img
                                  src="/img/pizzas/placeholder-pizza.svg"
                                  alt={item.nome}
                                  className="h-full w-full object-contain p-2"
                                />
                              )}
                            </div>

                            {/* Nome, detalhes e preço */}
                            <div className="min-w-0 flex-1">
                              <p
                                className="truncate text-sm font-extrabold text-[#1f1211] sm:text-[15px]"
                                title={item.nome}
                              >
                                {item.nome}
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] font-medium text-[#75645c]">
                                {item.tamanho && (
                                  <span>
                                    {item.tamanho}
                                    {fatiasLabel ? ` • ${fatiasLabel}` : ""}
                                  </span>
                                )}
                                {item.bordaNome && (
                                  <span>• Borda {item.bordaNome}</span>
                                )}
                                <Image
                                  src="/img/natal/arvore-natal.webp"
                                  alt=""
                                  width={179}
                                  height={232}
                                  aria-hidden="true"
                                  className="inline-block h-3.5 w-auto"
                                />
                              </p>
                              <p className="mt-1 text-sm font-extrabold text-[#b3121a]">
                                {formatarMoeda(item.preco * item.quantidade)}
                              </p>
                            </div>

                            {/* Stepper - 1 + e lixeira */}
                            <div className="flex shrink-0 items-center gap-1.5 self-center">
                              <div className="inline-flex items-center rounded-xl border border-[#e6d7c3] bg-[#fffdf9]">
                                <button
                                  type="button"
                                  aria-label={`Diminuir quantidade de ${item.nome}`}
                                  onClick={() =>
                                    updateQty(
                                      item.pratoId,
                                      item.quantidade - 1,
                                      item.tamanho,
                                      item.observacoes,
                                      item.uid,
                                    )
                                  }
                                  className="grid h-8 w-7 cursor-pointer place-items-center text-[#5c4840] transition hover:text-[#b3121a]"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-6 text-center text-xs font-extrabold text-[#1f1211]">
                                  {item.quantidade}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Aumentar quantidade de ${item.nome}`}
                                  onClick={() =>
                                    updateQty(
                                      item.pratoId,
                                      item.quantidade + 1,
                                      item.tamanho,
                                      item.observacoes,
                                      item.uid,
                                    )
                                  }
                                  className="grid h-8 w-7 cursor-pointer place-items-center text-[#5c4840] transition hover:text-[#b3121a]"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                aria-label={`Remover ${item.nome}`}
                                onClick={() =>
                                  remove(
                                    item.pratoId,
                                    item.tamanho,
                                    item.observacoes,
                                    item.uid,
                                  )
                                }
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-xl text-[#b3121a] transition hover:bg-[#fff0f0]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {/* Observação inline estável do item */}
                          <div className="relative mt-2.5">
                            <input
                              type="text"
                              placeholder="Observações (ex: sem cebola)"
                              value={item.observacoes || ""}
                              onChange={(e) =>
                                updateObs(
                                  item.pratoId,
                                  e.target.value,
                                  item.tamanho,
                                  item.observacoes,
                                  item.uid,
                                )
                              }
                              className="h-9 w-full rounded-xl border border-[#ebe0d0] bg-[#fcf9f4] pl-3 pr-8 text-xs text-[#241312] outline-none transition placeholder:text-[#9c8d84] focus:border-[#b5121a] focus:bg-white sm:text-sm"
                            />
                            <Pencil
                              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#b09f92]"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex cursor-pointer items-center gap-1 pt-0.5 text-xs font-bold text-[#a6121a] transition hover:underline sm:text-sm"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Adicionar mais itens ao cardápio</span>
                  </button>
                )}
              </section>

              {/* Faixa Natalina de Upsell Real ("Complete sua ceia") */}
              {sugestaoUpsell && items.length > 0 && (
                <div className="relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#d69a2c]/60 bg-linear-to-r from-[#8f0a11] via-[#b0131b] to-[#870910] px-3.5 py-3 text-white shadow-[0_6px_18px_rgba(127,10,15,0.22)]">
                  <Image
                    src="/img/natal/floco-neve.webp"
                    alt=""
                    width={148}
                    height={169}
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-24 h-12 w-auto opacity-20"
                  />
                  <div className="relative z-10 min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-xs font-extrabold text-[#ffe28a]">
                      <GiftBoxIllustration className="h-4 w-4 shrink-0" />
                      <span>Complete sua ceia:</span>
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-white/95 sm:text-[13px]">
                      Adicione <strong>{sugestaoUpsell.nome}</strong> por{" "}
                      <strong className="text-[#ffd873]">
                        +{formatarMoeda(sugestaoUpsell.preco)}
                      </strong>
                      !
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      add(
                        {
                          pratoId: sugestaoUpsell.id,
                          nome: sugestaoUpsell.nome,
                          preco: sugestaoUpsell.preco,
                          imagem: sugestaoUpsell.imagem ?? null,
                        },
                        1,
                      );
                      toast.success(
                        `${sugestaoUpsell.nome} adicionado ao pedido!`,
                      );
                    }}
                    className="relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#f8d778]/65 bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/25 active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Adicionar</span>
                  </button>
                </div>
              )}

              {/* Dados e Entrega */}
              <section className="space-y-3">
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#241312] sm:text-base">
                    <span>Dados e Entrega</span>
                    <MapPin className="h-4 w-4 text-[#c41720]" />
                  </h3>

                  {isGoogleLoggedIn ? (
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5e4d45]">
                      <span>
                        Conectado como{" "}
                        <strong className="text-[#1f1211]">
                          {googleFirstName || nomeCliente || "Cliente"}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#e5d8c6] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#5c4b43]">
                        <GoogleGIcon className="h-3 w-3" />
                        Conectado via Google
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-[#6f5d54]">
                      Quer salvar seu histórico?{" "}
                      <Link
                        href="/meus-pedidos"
                        onClick={() => setOpen(false)}
                        className="font-bold text-[#a6121a] underline-offset-2 hover:underline"
                      >
                        Entrar com Google
                      </Link>
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#2f1d19]">
                      Nome completo <span className="text-[#c41720]">*</span>
                    </label>
                    <Input
                      value={nomeCliente}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Seu nome completo"
                      required
                      className="h-11 rounded-xl border-[#e3d4bf] bg-white text-sm text-[#1f1211] focus-visible:border-[#b5121a] focus-visible:ring-[#ffd873]/40"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#2f1d19]">
                      WhatsApp / Telefone{" "}
                      <span className="text-[#c41720]">*</span>
                    </label>
                    <Input
                      value={telefone}
                      onChange={(e) => {
                        const value = e.target.value.replace(
                          /[^0-9()\s\-+]/g,
                          "",
                        );
                        setTelefone(value);
                      }}
                      onBlur={checkAndPrefillByPhone}
                      placeholder="(83) 9 9999-9999"
                      type="tel"
                      inputMode="tel"
                      disabled={loading}
                      className="h-11 rounded-xl border-[#e3d4bf] bg-white text-sm text-[#1f1211] focus-visible:border-[#b5121a] focus-visible:ring-[#ffd873]/40"
                    />
                    {checandoCliente && (
                      <p className="mt-1 text-[11px] text-[#8a7568]">
                        Buscando cadastro pelo telefone...
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#2f1d19]">
                      Endereço de entrega{" "}
                      <span className="text-[#c41720]">*</span>
                    </label>
                    <Input
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      placeholder="Rua, número, bairro"
                      className="h-11 rounded-xl border-[#e3d4bf] bg-white text-sm text-[#1f1211] focus-visible:border-[#b5121a] focus-visible:ring-[#ffd873]/40"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#2f1d19]">
                      Cidade <span className="text-[#c41720]">*</span>
                    </label>
                    <Select
                      value={cidadeEntrega}
                      onValueChange={(v) =>
                        setCidadeEntrega(v as keyof typeof CIDADES_ENTREGA)
                      }
                    >
                      <SelectTrigger className="h-11 w-full rounded-xl border-[#e3d4bf] bg-white text-sm text-[#1f1211]">
                        <SelectValue placeholder="Selecione a cidade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nova_floresta_pb">
                          Nova Floresta - PB • Entrega: R$ 2,00
                        </SelectItem>
                        <SelectItem value="jacana_rn">
                          Jaçanã - RN • Entrega: R$ 5,00
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Opção salvar cadastro apenas para visitantes sem Google */}
                  {!isGoogleLoggedIn && (
                    <div className="rounded-xl border border-[#ece0ce] bg-white/75 p-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#4a362e]">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded accent-[#b3121a]"
                          checked={salvarDados}
                          onChange={(e) => setSalvarDados(e.target.checked)}
                        />
                        Salvar dados para próximos pedidos
                      </label>
                      {salvarDados && (
                        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="E-mail (opcional)"
                            className="h-10 rounded-xl border-[#e3d4bf] bg-white text-xs"
                          />
                          <Input
                            type="date"
                            value={nascimento}
                            onChange={(e) => setNascimento(e.target.value)}
                            aria-label="Data de nascimento (opcional)"
                            className="h-10 rounded-xl border-[#e3d4bf] bg-white text-xs"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* Forma de Pagamento em 3 Cards Visuais */}
              <section className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#241312] sm:text-base">
                  <span>Forma de Pagamento</span>
                  <CardPayIcon className="h-4.5 w-4.5" />
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  {/* Pix */}
                  <button
                    type="button"
                    onClick={() => setPayment("pix")}
                    className={`relative flex min-h-[60px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-left transition ${
                      payment === "pix"
                        ? "border-2 border-[#c85a17] bg-[#fffaf0] shadow-xs"
                        : "border-[#e3d4bf] bg-white hover:border-[#c89228]"
                    }`}
                  >
                    {payment === "pix" && (
                      <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#2e9d53] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                    <PixDiamondIcon className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-xs font-extrabold text-[#1f1211]">
                        Pix
                      </span>
                      <span className="block truncate text-[10px] font-medium text-[#7c6a60]">
                        Rápido
                      </span>
                    </div>
                  </button>

                  {/* Cartão */}
                  <button
                    type="button"
                    onClick={() => setPayment("cartao")}
                    className={`relative flex min-h-[60px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-left transition ${
                      payment === "cartao"
                        ? "border-2 border-[#c85a17] bg-[#fffaf0] shadow-xs"
                        : "border-[#e3d4bf] bg-white hover:border-[#c89228]"
                    }`}
                  >
                    {payment === "cartao" && (
                      <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#2e9d53] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                    <CardPayIcon className="h-5 w-5 shrink-0" />
                    <span className="text-xs font-extrabold text-[#1f1211]">
                      Cartão
                    </span>
                  </button>

                  {/* Dinheiro */}
                  <button
                    type="button"
                    onClick={() => setPayment("dinheiro")}
                    className={`relative flex min-h-[60px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-left transition ${
                      payment === "dinheiro"
                        ? "border-2 border-[#c85a17] bg-[#fffaf0] shadow-xs"
                        : "border-[#e3d4bf] bg-white hover:border-[#c89228]"
                    }`}
                  >
                    {payment === "dinheiro" && (
                      <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#2e9d53] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                    <CashPayIcon className="h-5 w-5 shrink-0" />
                    <span className="text-xs font-extrabold text-[#1f1211]">
                      Dinheiro
                    </span>
                  </button>
                </div>

                {payment === "dinheiro" && (
                  <div className="pt-1">
                    <label className="mb-1 block text-xs font-bold text-[#2f1d19]">
                      Troco para (opcional)
                    </label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      placeholder="Ex: 100,00"
                      value={troco}
                      onChange={(e) => setTroco(e.target.value)}
                      className="h-10 rounded-xl border-[#e3d4bf] bg-white text-sm"
                    />
                  </div>
                )}
              </section>

              {/* Observações Gerais */}
              <section className="space-y-1.5 pb-2">
                <label className="block text-xs font-bold text-[#2f1d19] sm:text-sm">
                  Observações gerais do pedido (opcional)
                </label>
                <Textarea
                  value={observacoes}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Ex: campainha quebrada, deixar na portaria..."
                  className="min-h-20 w-full resize-none rounded-xl border-[#e3d4bf] bg-white text-xs text-[#1f1211] placeholder:text-[#9c8d84] focus-visible:border-[#b5121a] sm:text-sm"
                />
              </section>
            </div>

            {/* 3. Rodapé Fixo com Listra Natalina e Botão Finalizar */}
            <div className="relative shrink-0 bg-white shadow-[0_-8px_24px_rgba(74,24,14,0.1)]">
              {/* Listra festiva vermelho/verde/dourado no topo do rodapé */}
              <div
                aria-hidden="true"
                className="h-1 w-full"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #b3121a 0 18px, #ffffff 18px 24px, #1e7a3d 24px 42px, #f2c94c 42px 48px)",
                }}
              />

              <div className="px-4 pb-[calc(env(safe-area-inset-bottom)+0.9rem)] pt-3 text-center sm:px-5 sm:pb-4">
                <p className="text-xs font-medium text-[#5e4c43]">
                  Subtotal:{" "}
                  <strong className="font-bold text-[#1f1211]">
                    {formatarMoeda(subtotal)}
                  </strong>{" "}
                  • Entrega:{" "}
                  <strong className="font-bold text-[#1f1211]">
                    {formatarMoeda(taxaEntregaCidade)}
                  </strong>
                </p>

                <p className="mt-0.5 text-lg font-extrabold text-[#b3121a] sm:text-xl">
                  Total: {formatarMoeda(totalComEntrega)}
                </p>

                {!minOk && items.length > 0 && (
                  <p className="mt-1 text-xs font-semibold text-[#c41720]">
                    Pedido mínimo: {formatarMoeda(Number(settings.pedidoMinimo))}
                  </p>
                )}

                <button
                  type="button"
                  disabled={
                    loading ||
                    items.length === 0 ||
                    !minOk ||
                    !settings.aceitarPedidos
                  }
                  onClick={finalizarPedido}
                  className="mt-2.5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-b from-[#cb1821] to-[#9b0c14] px-5 text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(155,12,20,0.32)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 sm:text-base"
                >
                  {settings.aceitarPedidos ? (
                    loading ? (
                      <span>Enviando pedido...</span>
                    ) : (
                      <>
                        <span>
                          Finalizar Pedido • {formatarMoeda(totalComEntrega)}
                        </span>
                        <Image
                          src="/img/natal/arvore-natal.webp"
                          alt=""
                          width={179}
                          height={232}
                          aria-hidden="true"
                          className="h-5 w-auto"
                        />
                      </>
                    )
                  ) : (
                    <span>Pedidos pausados</span>
                  )}
                </button>

                <p className="mt-2 text-[11px] font-medium text-[#8a7970]">
                  Pedido seguro • Recebimento via WhatsApp / Pix
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Barra fixa mobile */}
      {itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(env(safe-area-inset-bottom)+0.6rem)] pt-2 sm:hidden">
          <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-[1.5rem] border border-[#ffd873]/30 bg-linear-to-r from-[#9e0c14] via-[#b5121a] to-[#8f0a11] p-3 text-white shadow-[0_10px_28px_rgba(110,10,16,0.38)]">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`relative grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-xl bg-white text-[#a60e16] shadow-sm hover:bg-[#fff5e6] ${cartPulse ? "anim-soft-bounce" : ""}`}
              aria-label="Abrir carrinho"
            >
              <ShoppingCart className="h-6 w-6" />
              <span
                className={`absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#ffd54f] px-1 text-[11px] font-black text-[#2b1212] shadow ${cartPulse ? "anim-soft-bounce" : ""}`}
              >
                {itemCount}
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold">
                {itemCount} {itemCount === 1 ? "item" : "itens"} no carrinho
              </p>
              <p className="text-xs font-semibold text-[#ffe8cc]">
                {formatarMoeda(totalComEntrega)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="h-11 shrink-0 cursor-pointer rounded-xl bg-linear-to-b from-[#fae496] to-[#e5b53d] px-4 text-sm font-extrabold text-[#4f1200] shadow-md transition active:scale-95"
            >
              Ver carrinho
            </button>
          </div>
        </div>
      )}

      {/* Modal de confirmação pós-pedido no tema natalino */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#ebd7ba] bg-white text-center shadow-2xl">
            <div className="bg-linear-to-r from-[#8f0a11] via-[#b3121a] to-[#8f0a11] px-5 py-4 text-white">
              <Image
                src="/img/natal/arvore-natal.webp"
                alt=""
                width={179}
                height={232}
                aria-hidden="true"
                className="mx-auto mb-1.5 h-10 w-auto drop-shadow"
              />
              <h2 className="text-xl font-extrabold">Pedido recebido!</h2>
              <p className="mt-0.5 text-xs text-[#fde6ce]">
                Seu pedido já está sendo preparado com carinho.
              </p>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-[#f2d694] bg-[#fffaf0] p-3.5 text-left">
                <p className="text-xs font-extrabold text-[#8a4508] sm:text-sm">
                  Confirmação rápida no WhatsApp
                </p>
                <p className="mt-1 text-xs text-[#6e5232]">
                  Por segurança, confirme seu pedido no WhatsApp para agilizar o
                  preparo e a entrega.
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1f9d55] px-4 text-sm font-extrabold text-white shadow-md transition hover:bg-[#198245]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Confirmar no WhatsApp</span>
                </a>

                <Link
                  href="/meus-pedidos"
                  onClick={() => setShowConfirm(false)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-linear-to-b from-[#cb1821] to-[#9b0c14] px-4 text-sm font-extrabold text-white shadow-sm transition hover:brightness-105"
                >
                  Acompanhar em Meus Pedidos
                </Link>

                <button
                  type="button"
                  onClick={() => setShowConfirm(false)}
                  className="h-10 w-full cursor-pointer rounded-xl border border-[#e5d6c3] bg-[#faf4e8] text-xs font-bold text-[#5c463c] transition hover:bg-[#f3e8d4]"
                >
                  Voltar ao cardápio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
