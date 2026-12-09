import "server-only";

import type { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { prisma } from "@/lib/prisma";
import { getSupabaseEnv, getSupabaseServerSafe } from "@/lib/supabaseServer";

const PERSISTENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 90; // 90 dias

export type PendingAuthCookie = {
  name: string;
  value: string;
  options?: CookieOptions;
};

export function aplicarCookiesSessao(
  response: NextResponse,
  cookiesToSet: PendingAuthCookie[],
) {
  for (const { name, value, options } of cookiesToSet) {
    const isRemoving = value === "" || options?.maxAge === 0;
    response.cookies.set(name, value, {
      ...options,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      ...(isRemoving
        ? { maxAge: 0 }
        : { maxAge: options?.maxAge ?? PERSISTENT_COOKIE_MAX_AGE }),
    });
  }
  return response;
}

export type CustomerAuthUser = {
  id: string;
  email: string;
  nome: string;
  avatarUrl: string | null;
  provider: string;
};

export type SerializedCliente = {
  id: number;
  nome: string;
  telefone: string;
  email: string | null;
  endereco: string | null;
  cidade: string | null;
};

export type SerializedPedidoCliente = {
  id: number;
  dailyNumber: number | null;
  nomeCliente: string;
  telefone: string | null;
  endereco: string | null;
  observacoes: string | null;
  status: string;
  valorTotal: number;
  createdAt: string;
  avaliacao: {
    estrelas: number;
    comentario: string | null;
    createdAt: string;
  } | null;
  itens: Array<{
    id: number;
    pratoId: number;
    nomePrato: string;
    quantidade: number;
    precoUnit: number;
    subtotal: number;
    tamanho: string | null;
    bordaNome: string | null;
    bordaPreco: number | null;
    observacoes: string | null;
  }>;
};

export function extrairDigitosTelefone(telefone: string) {
  return telefone.replace(/\D/g, "");
}

function montarVariantesTelefone(telefone: string): string[] {
  const limpo = telefone.trim();
  const digitos = extrairDigitosTelefone(limpo);
  const variantes = new Set<string>();
  if (limpo) variantes.add(limpo);
  if (digitos) variantes.add(digitos);

  // Também considerar sem prefixo 55 se vier com DDI
  const semDdi =
    digitos.length >= 12 && digitos.startsWith("55")
      ? digitos.slice(2)
      : digitos;
  if (semDdi) variantes.add(semDdi);

  for (const base of new Set([digitos, semDdi])) {
    if (base.length === 11) {
      variantes.add(
        `(${base.slice(0, 2)}) ${base.slice(2, 7)}-${base.slice(7)}`,
      );
      variantes.add(
        `(${base.slice(0, 2)}) ${base.slice(2, 3)} ${base.slice(3, 7)}-${base.slice(7)}`,
      );
      variantes.add(`${base.slice(0, 2)} ${base.slice(2, 7)}-${base.slice(7)}`);
    } else if (base.length === 10) {
      variantes.add(
        `(${base.slice(0, 2)}) ${base.slice(2, 6)}-${base.slice(6)}`,
      );
      variantes.add(`${base.slice(0, 2)} ${base.slice(2, 6)}-${base.slice(6)}`);
    }
  }
  return Array.from(variantes);
}

async function getSupabaseClientForRequest(
  request?: NextRequest,
  pendingCookies?: PendingAuthCookie[],
) {
  if (request) {
    const { url, key, valid } = getSupabaseEnv();
    if (!valid || !url || !key) return null;
    return createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          if (pendingCookies) {
            pendingCookies.push(...cookiesToSet);
          }
        },
      },
    });
  }
  return getSupabaseServerSafe();
}

export async function buscarClientesPorEmail(
  email: string,
): Promise<SerializedCliente[]> {
  const limpo = email.trim();
  if (!limpo) return [];
  try {
    return await prisma.cliente.findMany({
      where: {
        email: { equals: limpo, mode: "insensitive" },
      },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        nome: true,
        telefone: true,
        email: true,
        endereco: true,
        cidade: true,
      },
    });
  } catch (err) {
    console.error("[clienteAuth] Erro ao buscar clientes por email:", err);
    return [];
  }
}

export async function getClienteLogado(request?: NextRequest): Promise<{
  user: CustomerAuthUser;
  cliente: SerializedCliente | null;
  clientes: SerializedCliente[];
  cookiesToSet: PendingAuthCookie[];
} | null> {
  const pendingCookies: PendingAuthCookie[] = [];
  const supabase = await getSupabaseClientForRequest(request, pendingCookies);
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const email = (user.email ?? "").trim();
  const nome =
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta.name === "string" && meta.name.trim()) ||
    (email ? email.split("@")[0] : "Cliente");
  const avatarUrl =
    (typeof meta.avatar_url === "string" && meta.avatar_url.trim()) ||
    (typeof meta.picture === "string" && meta.picture.trim()) ||
    null;
  const provider =
    typeof user.app_metadata?.provider === "string"
      ? user.app_metadata.provider
      : "google";

  const clientes = email ? await buscarClientesPorEmail(email) : [];
  const cliente = clientes[0] ?? null;

  return {
    user: {
      id: user.id,
      email,
      nome,
      avatarUrl,
      provider,
    },
    cliente,
    clientes,
    cookiesToSet: pendingCookies,
  };
}

export async function buscarPedidosDoCliente(
  clientesInput: SerializedCliente | SerializedCliente[] | null,
): Promise<SerializedPedidoCliente[]> {
  const listaClientes = Array.isArray(clientesInput)
    ? clientesInput
    : clientesInput
      ? [clientesInput]
      : [];

  if (listaClientes.length === 0) return [];

  const clienteIds = listaClientes.map((c) => c.id);
  const variantesTelefone = new Set<string>();
  for (const c of listaClientes) {
    if (c.telefone) {
      for (const v of montarVariantesTelefone(c.telefone)) {
        variantesTelefone.add(v);
      }
    }
  }

  const condicoes: Array<Record<string, unknown>> = [
    { clienteId: { in: clienteIds } },
  ];
  if (variantesTelefone.size > 0) {
    condicoes.push({ telefone: { in: Array.from(variantesTelefone) } });
  }

  const pedidos = await prisma.pedido.findMany({
    where: {
      OR: condicoes,
    },
    include: {
      itens: true,
      avaliacao: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  });

  return pedidos.map((pedido) => ({
    id: pedido.id,
    dailyNumber: pedido.dailyNumber ?? null,
    nomeCliente: pedido.nomeCliente,
    telefone: pedido.telefone,
    endereco: pedido.endereco,
    observacoes: pedido.observacoes,
    status: pedido.status,
    valorTotal: Number(pedido.valorTotal),
    createdAt: pedido.createdAt.toISOString(),
    avaliacao: pedido.avaliacao
      ? {
          estrelas: pedido.avaliacao.estrelas,
          comentario: pedido.avaliacao.comentario,
          createdAt: pedido.avaliacao.createdAt.toISOString(),
        }
      : null,
    itens: pedido.itens.map((item) => ({
      id: item.id,
      pratoId: item.pratoId,
      nomePrato: item.nomePrato,
      quantidade: item.quantidade,
      precoUnit: Number(item.precoUnit),
      subtotal: Number(item.subtotal),
      tamanho: item.tamanho,
      bordaNome: item.bordaNome,
      bordaPreco: item.bordaPreco !== null ? Number(item.bordaPreco) : null,
      observacoes: item.observacoes,
    })),
  }));
}

export async function vincularOuCriarClienteParaUsuario({
  user,
  telefone,
  nome,
  endereco,
  cidade,
}: {
  user: CustomerAuthUser;
  telefone: string;
  nome?: string;
  endereco?: string;
  cidade?: string;
}): Promise<SerializedCliente | null> {
  const email = user.email.trim().toLowerCase();
  const telefoneLimpo = telefone.trim();
  const digitos = extrairDigitosTelefone(telefoneLimpo);

  if (!email || digitos.length < 8 || digitos.length > 15) {
    return null;
  }

  const variantes = montarVariantesTelefone(telefoneLimpo);

  // 1. Verificar se já existe cliente vinculado ao email da conta Google
  const porEmail = await prisma.cliente.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    orderBy: { updatedAt: "desc" },
  });

  // 2. Verificar se já existe cliente com esse telefone (pedidos antigos!)
  const porTelefone = await prisma.cliente.findFirst({
    where: { telefone: { in: variantes } },
  });

  let clienteFinal;

  if (porEmail && porTelefone && porEmail.id !== porTelefone.id) {
    // Existem dois cadastros separados (ex.: cliente corrigiu o telefone ou já tinha cadastro antigo por telefone).
    // Vincula o cadastro do telefone informado também ao e-mail Google (se não pertencer a outro e-mail)
    // e usa o cadastro atualizado para os próximos pedidos.
    if (!porTelefone.email || porTelefone.email.toLowerCase() === email) {
      clienteFinal = await prisma.cliente.update({
        where: { id: porTelefone.id },
        data: {
          email,
          nome: nome?.trim() || porTelefone.nome || porEmail.nome || user.nome,
          ...(endereco?.trim() ? { endereco: endereco.trim() } : {}),
          ...(cidade?.trim() ? { cidade: cidade.trim() } : {}),
          aceitaEmail: true,
        },
      });
    } else {
      clienteFinal = await prisma.cliente.update({
        where: { id: porEmail.id },
        data: {
          nome: nome?.trim() || porEmail.nome || user.nome,
          ...(endereco?.trim() ? { endereco: endereco.trim() } : {}),
          ...(cidade?.trim() ? { cidade: cidade.trim() } : {}),
          aceitaEmail: true,
        },
      });
    }
  } else if (porEmail) {
    clienteFinal = await prisma.cliente.update({
      where: { id: porEmail.id },
      data: {
        nome: nome?.trim() || porEmail.nome || user.nome,
        telefone: telefoneLimpo,
        ...(endereco?.trim() ? { endereco: endereco.trim() } : {}),
        ...(cidade?.trim() ? { cidade: cidade.trim() } : {}),
        aceitaEmail: true,
      },
    });
  } else if (porTelefone) {
    clienteFinal = await prisma.cliente.update({
      where: { id: porTelefone.id },
      data: {
        email,
        nome: nome?.trim() || porTelefone.nome || user.nome,
        ...(endereco?.trim() ? { endereco: endereco.trim() } : {}),
        ...(cidade?.trim() ? { cidade: cidade.trim() } : {}),
        aceitaEmail: true,
      },
    });
  } else {
    clienteFinal = await prisma.cliente.create({
      data: {
        nome: nome?.trim() || user.nome,
        telefone: telefoneLimpo,
        email,
        endereco: endereco?.trim() || null,
        cidade: cidade?.trim() || null,
        aceitaWhatsApp: true,
        aceitaEmail: true,
        aceitaPromocoes: true,
      },
    });
  }

  // Vincula retroativamente pedidos órfãos com esse telefone ao clienteId
  await prisma.pedido.updateMany({
    where: {
      clienteId: null,
      telefone: { in: variantes },
    },
    data: {
      clienteId: clienteFinal.id,
    },
  });

  return {
    id: clienteFinal.id,
    nome: clienteFinal.nome,
    telefone: clienteFinal.telefone,
    email: clienteFinal.email,
    endereco: clienteFinal.endereco,
    cidade: clienteFinal.cidade,
  };
}
