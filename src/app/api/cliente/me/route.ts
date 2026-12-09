import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  aplicarCookiesSessao,
  buscarClientesPorEmail,
  buscarPedidosDoCliente,
  extrairDigitosTelefone,
  getClienteLogado,
  vincularOuCriarClienteParaUsuario,
} from "@/lib/clienteAuth";

export const dynamic = "force-dynamic";

const vincularTelefoneSchema = z.object({
  telefone: z
    .string()
    .min(1, "Informe seu telefone")
    .refine((value) => {
      const digitos = extrairDigitosTelefone(value);
      return digitos.length >= 8 && digitos.length <= 15;
    }, "Telefone deve ter entre 8 e 15 dígitos"),
  nome: z.string().trim().min(2).max(200).optional(),
  endereco: z.string().trim().max(300).optional(),
  cidade: z.string().trim().max(100).optional(),
});

function calcularResumo(pedidos: Array<{ status: string }>) {
  const statusAtivos = new Set(["pendente", "em_preparo", "saiu_entrega"]);
  const emAndamento = pedidos.filter((p) => statusAtivos.has(p.status)).length;
  const entregues = pedidos.filter((p) => p.status === "entregue").length;
  return {
    totalPedidos: pedidos.length,
    emAndamento,
    entregues,
  };
}

export async function GET(request: NextRequest) {
  try {
    const sessao = await getClienteLogado(request);
    if (!sessao) {
      return NextResponse.json({ authenticated: false });
    }

    const pedidos = await buscarPedidosDoCliente(sessao.clientes);
    const response = NextResponse.json({
      authenticated: true,
      user: sessao.user,
      cliente: sessao.cliente,
      pedidos,
      resumo: calcularResumo(pedidos),
    });
    return aplicarCookiesSessao(response, sessao.cookiesToSet);
  } catch (error) {
    console.error("[GET /api/cliente/me] Erro:", error);
    return NextResponse.json(
      { erro: "Não foi possível carregar sua conta" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessao = await getClienteLogado(request);
    if (!sessao) {
      return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
    }

    const body = await request.json();
    const validacao = vincularTelefoneSchema.safeParse(body);
    if (!validacao.success) {
      return NextResponse.json(
        {
          erro:
            validacao.error.issues[0]?.message ||
            "Dados inválidos para vínculo",
        },
        { status: 400 },
      );
    }

    const clienteAtualizado = await vincularOuCriarClienteParaUsuario({
      user: sessao.user,
      telefone: validacao.data.telefone,
      nome: validacao.data.nome,
      endereco: validacao.data.endereco,
      cidade: validacao.data.cidade,
    });

    const todosClientes = sessao.user.email
      ? await buscarClientesPorEmail(sessao.user.email)
      : clienteAtualizado
        ? [clienteAtualizado]
        : [];

    const pedidos = await buscarPedidosDoCliente(
      todosClientes.length > 0 ? todosClientes : clienteAtualizado,
    );

    const response = NextResponse.json({
      authenticated: true,
      user: sessao.user,
      cliente: clienteAtualizado ?? todosClientes[0] ?? null,
      pedidos,
      resumo: calcularResumo(pedidos),
    });
    return aplicarCookiesSessao(response, sessao.cookiesToSet);
  } catch (error) {
    console.error("[POST /api/cliente/me] Erro:", error);
    return NextResponse.json(
      { erro: "Não foi possível vincular seu telefone agora" },
      { status: 500 },
    );
  }
}
