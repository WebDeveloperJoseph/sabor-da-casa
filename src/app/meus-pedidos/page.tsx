"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Link2,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  ScrollText,
  Search,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { AvaliarPedidoDialog } from "@/components/public/AvaliarPedidoDialog";
import { BuscaPedidosLoading } from "@/components/public/PedidoSkeleton";
import { GiftBoxIllustration } from "@/components/public/FestiveDecorations";
import { getSupabaseBrowser } from "@/lib/supabaseBrowser";
import type {
  CustomerAuthUser,
  SerializedCliente,
  SerializedPedidoCliente,
} from "@/lib/clienteAuth";

type FiltroPedidos = "todos" | "em_preparo" | "entregues";

const STATUS_ATIVOS = new Set(["pendente", "em_preparo", "saiu_entrega"]);

function GoogleGIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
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

function formatarMoeda(valor: number) {
  return `R$ ${Number(valor || 0)
    .toFixed(2)
    .replace(".", ",")}`;
}

function formatarDataPedido(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";

  const agora = new Date();
  const fmtDia = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const hora = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);

  if (fmtDia.format(data) === fmtDia.format(agora)) {
    return `Hoje, ${hora}`;
  }

  const diaMes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
  })
    .format(data)
    .replace(".", "");
  const capitalizado = diaMes.replace(
    / de ([a-z])/i,
    (_, letra: string) => ` ${letra.toUpperCase()}`,
  );
  return `${capitalizado}, ${hora}`;
}

function extrairPagamento(observacoes?: string | null): string | null {
  if (!observacoes) return null;
  const match = observacoes.match(/Pagamento:\s*([A-ZÀ-Úa-zà-ú]+)/i);
  if (!match?.[1]) return null;
  const raw = match[1].toLowerCase();
  if (raw.includes("pix")) return "Pago via Pix";
  if (raw.includes("cart")) return "Pago via Cartão";
  if (raw.includes("dinheir")) return "Pagamento em Dinheiro";
  return `Pagamento: ${match[1]}`;
}

function getEtapaAtiva(status: string): number {
  switch (status) {
    case "pendente":
      return 1;
    case "em_preparo":
      return 2;
    case "saiu_entrega":
      return 3;
    case "entregue":
      return 4;
    default:
      return 1;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "pendente":
      return {
        label: "Recebido",
        className: "bg-[#fef3c7] text-[#92400e] border-[#f5d08a]",
      };
    case "em_preparo":
      return {
        label: "Em Preparação",
        className: "bg-[#fef3d6] text-[#9a5508] border-[#f2d393]",
      };
    case "saiu_entrega":
      return {
        label: "Saiu para Entrega",
        className: "bg-[#e8f5e9] text-[#1b6e35] border-[#a5d6a7]",
      };
    case "entregue":
      return {
        label: "Entregue",
        className: "bg-[#e6f6ec] text-[#157347] border-[#b7e4c7]",
      };
    case "cancelado":
      return {
        label: "Cancelado",
        className: "bg-[#fdebec] text-[#a51119] border-[#f5c2c7]",
      };
    default:
      return {
        label: status,
        className: "bg-[#f3ece4] text-[#5c4840] border-[#dfd2c3]",
      };
  }
}

function getPrevisaoTexto(status: string, createdAt: string) {
  const base = new Date(createdAt);
  if (status === "saiu_entrega") {
    return "Pedido a caminho • Chegada estimada em 10-20 min";
  }
  if (!Number.isNaN(base.getTime())) {
    const previsao = new Date(base.getTime() + 35 * 60 * 1000);
    const horaPrevista = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
    }).format(previsao);
    return `Previsão estimada: ${horaPrevista} • Tempo médio: 30-45 min`;
  }
  return "Tempo estimado: 30-45 min";
}

function getIniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "SC";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export default function MeusPedidosPage() {
  const router = useRouter();

  const [carregandoSessao, setCarregandoSessao] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [usuario, setUsuario] = useState<CustomerAuthUser | null>(null);
  const [cliente, setCliente] = useState<SerializedCliente | null>(null);
  const [pedidos, setPedidos] = useState<SerializedPedidoCliente[]>([]);
  const [filtro, setFiltro] = useState<FiltroPedidos>("todos");
  const [detalhesAbertos, setDetalhesAbertos] = useState<Record<number, boolean>>({});

  // Login Google & logout states
  const [entrandoGoogle, setEntrandoGoogle] = useState(false);
  const [saindo, setSaindo] = useState(false);

  // Vincular telefone (quando logado com Google e quer importar pedidos antigos)
  const [mostrarVinculo, setMostrarVinculo] = useState(false);
  const [telefoneVinculo, setTelefoneVinculo] = useState("");
  const [vinculando, setVinculando] = useState(false);

  // Fallback consulta por telefone sem login (visitante)
  const [telefoneBusca, setTelefoneBusca] = useState("");
  const [buscandoTelefone, setBuscandoTelefone] = useState(false);
  const [erroBusca, setErroBusca] = useState("");
  const [buscouComoVisitante, setBuscouComoVisitante] = useState(false);

  const carregarConta = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregandoSessao(true);
    try {
      const res = await fetch("/api/cliente/me", { cache: "no-store" });
      if (!res.ok) {
        setAutenticado(false);
        setUsuario(null);
        setCliente(null);
        return;
      }
      const data = await res.json();
      if (data?.authenticated) {
        setAutenticado(true);
        setUsuario(data.user ?? null);
        setCliente(data.cliente ?? null);
        setPedidos(Array.isArray(data.pedidos) ? data.pedidos : []);
        if (data.cliente?.telefone) {
          setTelefoneVinculo(data.cliente.telefone);
        }
      } else {
        setAutenticado(false);
        setUsuario(null);
        setCliente(null);
      }
    } catch (err) {
      console.error("[MeusPedidos] Erro ao verificar sessão:", err);
    } finally {
      if (!silencioso) setCarregandoSessao(false);
    }
  }, []);

  useEffect(() => {
    carregarConta();

    // Carregar último telefone salvo no navegador para facilitar consulta de visitante
    const ultimo = window.localStorage.getItem("ultimoTelefone");
    if (ultimo) setTelefoneBusca(ultimo);

    // Exibir feedback se retornou de erro de OAuth
    const params = new URLSearchParams(window.location.search);
    const authError = params.get("authError");
    const reason = params.get("reason");
    if (authError) {
      toast.error(
        reason
          ? `Erro no login com Google: ${reason}`
          : "Não foi possível concluir o login com Google. Verifique a configuração do provedor Google no Supabase.",
      );
      window.history.replaceState({}, "", "/meus-pedidos");
    }
  }, [carregarConta]);

  // Atualização automática a cada 30s quando há pedido em andamento
  const temPedidoAtivo = useMemo(
    () => pedidos.some((p) => STATUS_ATIVOS.has(p.status)),
    [pedidos],
  );

  useEffect(() => {
    if (!autenticado || !temPedidoAtivo) return;
    const interval = window.setInterval(() => {
      carregarConta(true);
    }, 30000);
    return () => window.clearInterval(interval);
  }, [autenticado, temPedidoAtivo, carregarConta]);

  // Atualiza silenciosamente ao voltar para a aba
  useEffect(() => {
    if (!autenticado) return;
    const onFocus = () => carregarConta(true);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [autenticado, carregarConta]);

  const handleLoginGoogle = async () => {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      toast.error(
        "Supabase Auth não configurado neste ambiente. Verifique NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      return;
    }
    setEntrandoGoogle(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) {
        console.error("[Google OAuth] Erro:", error.message);
        toast.error(
          "Erro ao iniciar login com Google. Confirme se o provedor Google está ativado no Supabase.",
        );
        setEntrandoGoogle(false);
      }
    } catch (err) {
      console.error("[Google OAuth] Exceção:", err);
      toast.error("Não foi possível conectar ao Google agora.");
      setEntrandoGoogle(false);
    }
  };

  const handleSair = async () => {
    setSaindo(true);
    try {
      const supabase = getSupabaseBrowser();
      if (supabase) {
        await supabase.auth.signOut();
      }
      await fetch("/api/cliente/logout", { method: "POST" });
      setAutenticado(false);
      setUsuario(null);
      setCliente(null);
      setPedidos([]);
      setBuscouComoVisitante(false);
      toast.success("Você saiu da sua conta.");
    } catch {
      toast.error("Erro ao sair da conta.");
    } finally {
      setSaindo(false);
    }
  };

  const handleVincularTelefone = async (event: React.FormEvent) => {
    event.preventDefault();
    const limpo = telefoneVinculo.trim();
    if (limpo.replace(/\D/g, "").length < 8) {
      toast.error("Informe um telefone válido com DDD.");
      return;
    }
    setVinculando(true);
    try {
      const res = await fetch("/api/cliente/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telefone: limpo }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.erro || "Erro ao vincular telefone");
      }
      setCliente(data.cliente ?? null);
      setPedidos(Array.isArray(data.pedidos) ? data.pedidos : []);
      setMostrarVinculo(false);
      toast.success(
        data.pedidos?.length
          ? `Telefone vinculado! ${data.pedidos.length} pedido(s) encontrado(s).`
          : "Telefone vinculado à sua conta Google!",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao vincular telefone.",
      );
    } finally {
      setVinculando(false);
    }
  };

  const handleBuscarPorTelefone = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const limpo = telefoneBusca.trim();
    if (!limpo) {
      setErroBusca("Digite seu telefone para consultar.");
      return;
    }

    setBuscandoTelefone(true);
    setErroBusca("");
    try {
      window.localStorage.setItem("ultimoTelefone", limpo);
      const res = await fetch(
        `/api/pedidos?telefone=${encodeURIComponent(limpo)}`,
      );
      if (!res.ok) throw new Error("Falha ao buscar pedidos");
      const data = (await res.json()) as SerializedPedidoCliente[];
      setPedidos(Array.isArray(data) ? data : []);
      setBuscouComoVisitante(true);
      if (!Array.isArray(data) || data.length === 0) {
        setErroBusca("Nenhum pedido encontrado com este telefone.");
      }
    } catch {
      setErroBusca("Erro ao buscar pedidos. Tente novamente.");
    } finally {
      setBuscandoTelefone(false);
    }
  };

  const handlePedirNovamente = (pedido: SerializedPedidoCliente) => {
    if (!pedido.itens || pedido.itens.length === 0) {
      toast.error("Este pedido não possui itens disponíveis para repetir.");
      return;
    }
    try {
      const itensParaCarrinho = pedido.itens.map((item) => ({
        pratoId: item.pratoId,
        nome: item.nomePrato,
        preco: Number(item.precoUnit),
        quantidade: item.quantidade,
        tamanho: item.tamanho || undefined,
        bordaNome: item.bordaNome || undefined,
        bordaPreco: item.bordaPreco ?? undefined,
        observacoes: item.observacoes || undefined,
      }));
      window.sessionStorage.setItem(
        "sabor_reorder_items",
        JSON.stringify(itensParaCarrinho),
      );
      router.push("/");
    } catch {
      toast.error("Não foi possível preparar o pedido novamente.");
    }
  };

  const pedidosEmAndamento = useMemo(
    () => pedidos.filter((p) => STATUS_ATIVOS.has(p.status)),
    [pedidos],
  );
  const pedidosHistorico = useMemo(
    () => pedidos.filter((p) => !STATUS_ATIVOS.has(p.status)),
    [pedidos],
  );
  const totalEntregues = useMemo(
    () => pedidos.filter((p) => p.status === "entregue").length,
    [pedidos],
  );

  const exibirAndamento =
    (filtro === "todos" || filtro === "em_preparo") &&
    pedidosEmAndamento.length > 0;
  const exibirHistorico =
    (filtro === "todos" || filtro === "entregues") &&
    pedidosHistorico.length > 0;

  return (
    <div className="min-h-screen bg-linear-to-b from-[#fdf8ee] via-[#faf4e8] to-[#f6ecda] text-[#241412]">
      {/* 1. Cabeçalho Natalino Vermelho */}
      <header className="relative overflow-hidden bg-linear-to-b from-[#8c0a11] via-[#a31018] to-[#840910] text-white">
        {/* Guirlanda real no topo */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center"
          aria-hidden="true"
        >
          <Image
            src="/img/natal/guirlanda-topo.webp"
            alt=""
            width={1024}
            height={173}
            priority
            sizes="100vw"
            className="h-auto w-full max-w-[1280px] select-none object-contain object-top drop-shadow-[0_4px_10px_rgba(45,4,6,0.35)]"
          />
        </div>

        {/* Flocos sutis decorativos */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <Image
            src="/img/natal/floco-neve.webp"
            alt=""
            width={148}
            height={169}
            className="absolute -bottom-3 right-3 h-16 w-auto opacity-20"
          />
          <Image
            src="/img/natal/floco-neve.webp"
            alt=""
            width={148}
            height={169}
            className="absolute bottom-2 left-2 h-11 w-auto opacity-15"
          />
        </div>

        <div className="relative z-20 mx-auto max-w-2xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 transition hover:text-[#ffd873] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao cardápio</span>
          </Link>

          <div className="mt-3">
            <h1 className="relative inline-flex items-baseline text-[28px] font-extrabold tracking-tight text-white drop-shadow-[0_2px_4px_rgba(50,4,8,0.45)] sm:text-4xl">
              <span>Meus Pedidos</span>
              <Image
                src="/img/natal/gorro-natal.webp"
                alt=""
                width={344}
                height={262}
                aria-hidden="true"
                className="pointer-events-none -ml-4 -translate-y-4 h-auto w-9 rotate-12 select-none drop-shadow sm:-ml-5 sm:-translate-y-5 sm:w-11"
              />
            </h1>
            <p className="mt-1 text-xs font-medium text-[#fde6cd]/90 sm:text-sm">
              Acompanhe seus pedidos em tempo real e histórico
            </p>
          </div>
        </div>

        {/* Linha dourada metálica */}
        <div className="relative z-20 h-[3px] w-full bg-linear-to-r from-[#b8862d] via-[#fae39c] to-[#b8862d]" />
      </header>

      {/* 2. Conteúdo Principal */}
      <main className="mx-auto max-w-2xl space-y-5 px-3.5 pb-12 pt-5 sm:px-6">
        {carregandoSessao ? (
          <div className="space-y-4">
            <div className="h-32 animate-pulse rounded-2xl border border-[#ecdcc4] bg-white/80" />
            <BuscaPedidosLoading />
          </div>
        ) : autenticado && usuario ? (
          /* Card de Perfil Conectado via Google */
          <section
            aria-label="Perfil do cliente"
            className="anim-fade-up rounded-2xl border border-[#ebd8be] bg-white p-4 shadow-[0_8px_24px_rgba(88,36,16,0.08)] sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                {/* Avatar com selo Google */}
                <div className="relative h-14 w-14 shrink-0 sm:h-16 sm:w-16">
                  <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#f1dfc2] bg-[#8f0a10] shadow-xs">
                    {usuario.avatarUrl ? (
                      <Image
                        src={usuario.avatarUrl}
                        alt={usuario.nome}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-lg font-extrabold text-white">
                        {getIniciais(usuario.nome)}
                      </div>
                    )}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full border border-[#e7dfd3] bg-white shadow-xs">
                    <GoogleGIcon className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Nome, email e selo */}
                <div className="min-w-0">
                  <h2 className="truncate text-base font-extrabold text-[#1f1211] sm:text-lg">
                    {cliente?.nome || usuario.nome}
                  </h2>
                  <p className="truncate text-xs text-[#6f5e56] sm:text-sm">
                    {usuario.email}
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#e7dfd3] bg-[#faf6f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#5a4a42]">
                    <GoogleGIcon className="h-3 w-3 shrink-0" />
                    Conectado via Google
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSair}
                disabled={saindo}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#e6d6c4] bg-white px-3 py-1.5 text-xs font-bold text-[#9e141b] shadow-2xs transition hover:border-[#c9161e] hover:bg-[#fff3f3] disabled:opacity-60 sm:text-sm"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{saindo ? "Saindo..." : "Sair"}</span>
              </button>
            </div>

            {/* Faixa de resumo fidelidade / Clube Sabor da Casa */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-[#f0e4ce] bg-[#faf4e8] px-3 py-2.5 text-xs font-medium text-[#4e3325] sm:text-sm">
              <span>
                <strong className="font-extrabold text-[#1f1211]">
                  {pedidos.length}
                </strong>{" "}
                {pedidos.length === 1
                  ? "Pedido realizado"
                  : "Pedidos realizados"}
              </span>
              <span className="text-[#c5ad8c]" aria-hidden="true">
                •
              </span>
              <span className="inline-flex items-center gap-1">
                <span>Cliente Fiel</span>
                <Image
                  src="/img/natal/estrela-dourada.webp"
                  alt=""
                  width={212}
                  height={204}
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
              </span>
              <span className="text-[#c5ad8c]" aria-hidden="true">
                •
              </span>
              <span className="inline-flex items-center gap-1">
                <span>Clube Sabor da Casa</span>
                <GiftBoxIllustration className="h-4 w-4" />
              </span>
            </div>

            {/* Vínculo opcional de telefone para resgatar pedidos feitos antes do login Google */}
            {(!cliente?.telefone || mostrarVinculo) ? (
              <form
                onSubmit={handleVincularTelefone}
                className="mt-3.5 rounded-xl border border-[#edd9b6] bg-[#fffaf0] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#7c370b]">
                    <Link2 className="h-3.5 w-3.5" />
                    {cliente?.telefone
                      ? "Atualizar telefone vinculado"
                      : "Já pediu antes pelo telefone? Vincule para importar seu histórico:"}
                  </p>
                  {cliente?.telefone && (
                    <button
                      type="button"
                      onClick={() => setMostrarVinculo(false)}
                      className="cursor-pointer text-[11px] font-semibold text-[#8a6a53] hover:underline"
                    >
                      Fechar
                    </button>
                  )}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="tel"
                    placeholder="(83) 9 9999-9999"
                    value={telefoneVinculo}
                    onChange={(e) => setTelefoneVinculo(e.target.value)}
                    className="h-9 flex-1 rounded-lg border border-[#e3d3bc] bg-white px-3 text-xs text-[#231313] outline-none focus:border-[#b5121a] sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={vinculando}
                    className="cursor-pointer rounded-lg bg-[#b3121a] px-3.5 text-xs font-bold text-white transition hover:bg-[#8f0c13] disabled:opacity-60 sm:text-sm"
                  >
                    {vinculando ? "Salvando..." : "Vincular"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[#7a685e]">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3 text-[#b5121a]" />
                  Telefone vinculado: <strong>{cliente.telefone}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setMostrarVinculo(true)}
                  className="cursor-pointer font-semibold text-[#a51119] hover:underline"
                >
                  Alterar
                </button>
              </div>
            )}
          </section>
        ) : (
          /* Card de Login Google + Consulta Rápida por Telefone para Visitantes */
          <section className="anim-fade-up space-y-4">
            <div className="rounded-2xl border border-[#ebd8be] bg-white p-5 text-center shadow-[0_8px_24px_rgba(88,36,16,0.08)] sm:p-6">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-[#fff4de] ring-1 ring-[#f3d9a4]">
                <GoogleGIcon className="h-7 w-7" />
              </div>
              <h2 className="text-lg font-extrabold text-[#1f1211] sm:text-xl">
                Entre com o Google para salvar seus pedidos
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-[#66564f] sm:text-sm">
                Acompanhe seus pedidos em tempo real, repita sabores favoritos
                em 1 clique e tenha seus dados preenchidos automaticamente.
              </p>

              <button
                type="button"
                onClick={handleLoginGoogle}
                disabled={entrandoGoogle}
                className="mt-4 inline-flex w-full max-w-xs cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#dfd3c4] bg-white px-5 py-3 text-sm font-bold text-[#1f1211] shadow-[0_4px_14px_rgba(57,31,22,0.08)] transition hover:border-[#b5121a] hover:bg-[#fffaf4] active:scale-[0.99] disabled:opacity-60"
              >
                <GoogleGIcon className="h-5 w-5" />
                <span>
                  {entrandoGoogle
                    ? "Conectando ao Google..."
                    : "Continuar com Google"}
                </span>
              </button>

              <p className="mx-auto mt-2.5 max-w-xs text-[11px] leading-4 text-[#8c7a70]">
                Ao continuar, você concorda com nossos{" "}
                <Link
                  href="/termos"
                  className="font-semibold text-[#9e141b] underline-offset-2 hover:underline"
                >
                  Termos de Serviço
                </Link>{" "}
                e{" "}
                <Link
                  href="/privacidade"
                  className="font-semibold text-[#9e141b] underline-offset-2 hover:underline"
                >
                  Política de Privacidade
                </Link>
                .
              </p>

              {/* Divisor para consulta rápida sem login */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#ede2d2]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#99867b]">
                  ou consulte sem login
                </span>
                <div className="h-px flex-1 bg-[#ede2d2]" />
              </div>

              <form
                onSubmit={handleBuscarPorTelefone}
                className="mx-auto max-w-md text-left"
              >
                <label
                  htmlFor="telefone-consulta"
                  className="mb-1.5 block text-xs font-semibold text-[#594942]"
                >
                  Digite seu telefone para ver seus pedidos
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a8b82]" />
                    <input
                      id="telefone-consulta"
                      type="tel"
                      placeholder="(DDD) 9 9999-9999"
                      value={telefoneBusca}
                      onChange={(e) => setTelefoneBusca(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e3d6c5] bg-[#fffdf9] pl-9 pr-3 text-sm text-[#1f1211] outline-none transition focus:border-[#b5121a] focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={buscandoTelefone}
                    className="h-11 cursor-pointer rounded-xl bg-linear-to-b from-[#c41720] to-[#9b0c14] px-5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                  >
                    {buscandoTelefone ? "Buscando..." : "Buscar"}
                  </button>
                </div>
                {erroBusca && (
                  <p className="mt-2 text-xs font-medium text-[#b5121a]">
                    {erroBusca}
                  </p>
                )}
              </form>
            </div>
          </section>
        )}

        {/* 3. Abas de Filtro (Todos / Em preparo / Entregues) */}
        {!carregandoSessao && pedidos.length > 0 && (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {(
              [
                { key: "todos", label: `Todos (${pedidos.length})` },
                {
                  key: "em_preparo",
                  label: `Em preparo (${pedidosEmAndamento.length})`,
                },
                { key: "entregues", label: `Entregues (${totalEntregues})` },
              ] as const
            ).map(({ key, label }) => {
              const ativo = filtro === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFiltro(key)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                    ativo
                      ? "border-[#a60e16] bg-linear-to-b from-[#c41720] to-[#9b0c14] text-white shadow-[0_4px_12px_rgba(155,12,20,0.28)]"
                      : "border-[#e6d8c5] bg-white text-[#412820] hover:border-[#c41720] hover:text-[#9b0c14]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* 4. Pedidos em Andamento */}
        {!carregandoSessao && exibirAndamento && (
          <section className="space-y-3" aria-label="Pedidos em andamento">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1f1211] sm:text-lg">
              <Bell className="h-5 w-5 text-[#c89228]" strokeWidth={2} />
              <span>Pedidos em Andamento</span>
            </h2>

            {pedidosEmAndamento.map((pedido) => {
              const etapa = getEtapaAtiva(pedido.status);
              const badge = getStatusBadge(pedido.status);
              const pagamento = extrairPagamento(pedido.observacoes);
              const aberto = Boolean(detalhesAbertos[pedido.id]);
              const dataFormatada = formatarDataPedido(pedido.createdAt);
              const waMsg = encodeURIComponent(
                `Olá! Preciso de suporte sobre meu pedido de ${dataFormatada} (${pedido.nomeCliente}).`,
              );

              return (
                <article
                  key={pedido.id}
                  className="rounded-2xl border-2 border-[#b5371e]/75 bg-white p-4 shadow-[0_10px_26px_rgba(143,10,17,0.09)] sm:p-5"
                >
                  {/* Cabeçalho do pedido */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#1f1211] sm:text-base">
                      Seu Pedido • {dataFormatada}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  {/* Stepper de progresso verde em 3 etapas */}
                  <div className="mt-4 px-2">
                    <div className="relative flex items-center justify-between">
                      {/* Linha de fundo */}
                      <div className="absolute left-4 right-4 top-2.5 h-[2.5px] rounded-full bg-[#e4dcd1]" />
                      {/* Linha de progresso verde */}
                      <div
                        className="absolute left-4 top-2.5 h-[2.5px] rounded-full bg-[#2e9d53] transition-all duration-500"
                        style={{
                          width:
                            etapa <= 1
                              ? "0%"
                              : etapa === 2
                                ? "calc(50% - 16px)"
                                : "calc(100% - 32px)",
                        }}
                      />

                      {[
                        { num: 1, label: "Recebido" },
                        { num: 2, label: "Preparando" },
                        {
                          num: 3,
                          label:
                            pedido.status === "saiu_entrega"
                              ? "A Caminho"
                              : "No Forno",
                        },
                      ].map((step) => {
                        const concluido = etapa > step.num;
                        const atual = etapa === step.num;
                        return (
                          <div
                            key={step.num}
                            className="relative z-10 flex flex-col items-center gap-1.5"
                          >
                            {concluido ? (
                              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#2e9d53] text-white shadow-xs">
                                <Check className="h-3 w-3" strokeWidth={3} />
                              </span>
                            ) : atual ? (
                              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#e5f5d5] ring-2 ring-[#7eb344]">
                                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#5a8f29]" />
                              </span>
                            ) : (
                              <span className="h-5 w-5 rounded-full border-2 border-[#d8cec2] bg-white" />
                            )}
                            <span
                              className={`text-[11px] ${
                                atual
                                  ? "font-extrabold text-[#1f1211]"
                                  : concluido
                                    ? "font-semibold text-[#5b4d46]"
                                    : "font-medium text-[#9b8c84]"
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Previsão */}
                  <p className="mt-3.5 text-xs font-bold text-[#2b1815] sm:text-sm">
                    {getPrevisaoTexto(pedido.status, pedido.createdAt)}
                  </p>

                  {/* Lista de itens */}
                  <ul className="mt-2 space-y-1 text-xs text-[#4b3831] sm:text-sm">
                    {pedido.itens.map((item) => (
                      <li key={item.id} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8f0c13]" />
                        <span>
                          {item.quantidade}x {item.nomePrato}
                          {item.tamanho ? ` (${item.tamanho})` : ""}
                          {item.bordaNome ? ` + Borda ${item.bordaNome}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Total + Pagamento */}
                  <p className="mt-3 text-xs text-[#59463e] sm:text-sm">
                    <strong className="font-extrabold text-[#1f1211]">
                      Total: {formatarMoeda(pedido.valorTotal)}
                    </strong>
                    {pagamento ? ` • ${pagamento}` : ""}
                  </p>

                  {/* Detalhes expansíveis */}
                  {aberto && (
                    <div className="mt-3 space-y-1.5 rounded-xl border border-[#efe2d0] bg-[#fffaf2] p-3 text-xs text-[#5c4840]">
                      {pedido.endereco && (
                        <p>
                          <strong>Entrega:</strong> {pedido.endereco}
                        </p>
                      )}
                      {pedido.observacoes && (
                        <p>
                          <strong>Observações:</strong> {pedido.observacoes}
                        </p>
                      )}
                      <div className="pt-1">
                        {pedido.itens.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between py-0.5"
                          >
                            <span>
                              {item.quantidade}x {item.nomePrato}
                            </span>
                            <span className="font-semibold">
                              {formatarMoeda(item.subtotal)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Botões de ação */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDetalhesAbertos((prev) => ({
                          ...prev,
                          [pedido.id]: !prev[pedido.id],
                        }))
                      }
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#b52720] bg-white px-3 text-xs font-bold text-[#9e141b] transition hover:bg-[#fff3f3] sm:text-sm"
                    >
                      <span>Ver Detalhes / Ajuda</span>
                      {aberto ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <a
                      href={`https://wa.me/5583996444542?text=${waMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e3d1b0] bg-[#fcf6e8] px-3 text-xs font-bold text-[#614828] transition hover:border-[#c8a768] hover:bg-[#f9eed7] sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 text-[#1f8a4c]" />
                      <span>Suporte pelo WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* 5. Histórico de Pedidos */}
        {!carregandoSessao && exibirHistorico && (
          <section className="space-y-3" aria-label="Histórico de pedidos">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1f1211] sm:text-lg">
              <ScrollText className="h-5 w-5 text-[#c89228]" strokeWidth={2} />
              <span>Histórico de Pedidos</span>
            </h2>

            {pedidosHistorico.map((pedido) => {
              const badge = getStatusBadge(pedido.status);
              const pagamento = extrairPagamento(pedido.observacoes);
              const resumoItens = pedido.itens
                .map(
                  (i) =>
                    `${i.quantidade}x ${i.nomePrato}${i.tamanho ? ` ${i.tamanho}` : ""}`,
                )
                .join(" + ");

              return (
                <article
                  key={pedido.id}
                  className="rounded-2xl border border-[#ece0ce] bg-white p-4 shadow-[0_4px_16px_rgba(68,35,20,0.06)] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#1f1211] sm:text-base">
                      Pedido • {formatarDataPedido(pedido.createdAt)}
                    </h3>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                    >
                      <span>{badge.label}</span>
                      {pedido.status === "entregue" && (
                        <CheckCircle2 className="h-3.5 w-3.5 fill-[#198754] text-white" />
                      )}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs leading-5 text-[#4e3a33] sm:text-sm">
                    {resumoItens}
                  </p>

                  <p className="mt-1.5 text-xs text-[#69554c] sm:text-sm">
                    <strong className="font-extrabold text-[#1f1211]">
                      Total: {formatarMoeda(pedido.valorTotal)}
                    </strong>
                    {pagamento ? ` • ${pagamento}` : ""}
                  </p>

                  {/* Rodapé: já avaliado vs botão avaliar + Pedir Novamente */}
                  {pedido.avaliacao ? (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-[#4f3d35] sm:text-sm">
                        <span className="font-medium">Sua avaliação:</span>
                        <span
                          className="inline-flex items-center gap-0.5"
                          aria-label={`${pedido.avaliacao.estrelas} de 5 estrelas`}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`h-4 w-4 ${
                                n <= pedido.avaliacao!.estrelas
                                  ? "fill-[#f5b82e] text-[#f5b82e]"
                                  : "text-[#ded5ca]"
                              }`}
                            />
                          ))}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePedirNovamente(pedido)}
                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-linear-to-b from-[#c41720] to-[#9b0c14] px-4 text-xs font-bold text-white shadow-[0_4px_12px_rgba(155,12,20,0.25)] transition hover:brightness-105 active:scale-[0.98] sm:text-sm"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Pedir Novamente</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handlePedirNovamente(pedido)}
                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-linear-to-b from-[#c41720] to-[#9b0c14] px-3 text-xs font-bold text-white shadow-[0_4px_12px_rgba(155,12,20,0.25)] transition hover:brightness-105 active:scale-[0.98] sm:text-sm"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Pedir Novamente</span>
                      </button>

                      {pedido.status === "entregue" ? (
                        <AvaliarPedidoDialog
                          pedidoId={pedido.id}
                          triggerLabel="Avaliar Pedido"
                          triggerClassName="h-10 w-full cursor-pointer gap-1.5 rounded-xl border border-[#e3d1b0] bg-[#fcf6e8] text-xs font-bold text-[#6e5023] hover:border-[#c8a768] hover:bg-[#f9eed7] hover:text-[#573d17] sm:text-sm"
                          onSuccess={() => {
                            if (autenticado) {
                              carregarConta(true);
                            } else if (telefoneBusca) {
                              handleBuscarPorTelefone();
                            }
                          }}
                        />
                      ) : (
                        <Link
                          href="/"
                          className="inline-flex h-10 items-center justify-center rounded-xl border border-[#e3d1b0] bg-[#fcf6e8] text-xs font-bold text-[#6e5023] hover:bg-[#f9eed7] sm:text-sm"
                        >
                          Ver Cardápio
                        </Link>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {/* Estado vazio quando logado sem pedidos (ou filtro vazio) */}
        {!carregandoSessao &&
          (autenticado || buscouComoVisitante) &&
          !exibirAndamento &&
          !exibirHistorico && (
            <div className="rounded-2xl border border-[#eadbc4] bg-white px-5 py-10 text-center shadow-xs">
              <Image
                src="/img/natal/arvore-natal.webp"
                alt=""
                width={179}
                height={232}
                aria-hidden="true"
                className="mx-auto mb-3 h-12 w-auto"
              />
              <h3 className="text-base font-extrabold text-[#1f1211]">
                {pedidos.length === 0
                  ? "Você ainda não tem pedidos salvos aqui"
                  : "Nenhum pedido nesta aba"}
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs text-[#6e5d55] sm:text-sm">
                {pedidos.length === 0
                  ? "Faça seu próximo pedido no cardápio ou vincule seu telefone acima para importar pedidos anteriores."
                  : "Alterne para 'Todos' para visualizar o restante do seu histórico."}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                {pedidos.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setFiltro("todos")}
                    className="cursor-pointer rounded-xl bg-[#b3121a] px-4 py-2 text-xs font-bold text-white"
                  >
                    Ver todos os pedidos
                  </button>
                ) : (
                  <Link
                    href="/"
                    className="rounded-xl bg-linear-to-b from-[#c41720] to-[#9b0c14] px-5 py-2.5 text-xs font-bold text-white shadow-sm"
                  >
                    Explorar cardápio
                  </Link>
                )}
              </div>
            </div>
          )}

        {/* 6. Rodapé Clube Sabor da Casa */}
        <footer className="rounded-xl border border-[#efe2c8] bg-[#f9f1df] px-4 py-3 text-center text-xs font-semibold text-[#6b4823] sm:text-sm">
          <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
            <span>Boas Festas!</span>
            <Image
              src="/img/natal/arvore-natal.webp"
              alt=""
              width={179}
              height={232}
              aria-hidden="true"
              className="h-4 w-auto"
            />
            <span>Acumule pontos no Clube Sabor da Casa</span>
          </span>
        </footer>
      </main>
    </div>
  );
}
