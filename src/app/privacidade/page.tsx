import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Política de Privacidade | Sabor da Casa Pizzaria",
  description:
    "Política de Privacidade do cardápio digital da Sabor da Casa Pizzaria.",
};

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-[#faf6f0] text-[#241412]">
      <header className="bg-linear-to-r from-[#8c0a11] via-[#a31018] to-[#840910] text-white shadow-md">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 transition hover:text-[#ffd873] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao cardápio</span>
          </Link>
          <div className="mt-3 flex items-center gap-2.5">
            <ShieldCheck className="h-7 w-7 text-[#ffd873]" />
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Política de Privacidade
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#fde6cd] sm:text-sm">
            Sabor da Casa Pizzaria • Última atualização: Dezembro de 2026
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <article className="space-y-6 rounded-2xl border border-[#ebd8be] bg-white p-6 text-sm leading-6 text-[#46332b] shadow-sm sm:p-8">
          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              1. Quem somos
            </h2>
            <p className="mt-2">
              Esta Política de Privacidade descreve como a{" "}
              <strong>Sabor da Casa Pizzaria</strong> coleta, utiliza e protege
              os dados pessoais dos usuários do cardápio digital disponível em{" "}
              <strong>pizzariasabordacasa.site</strong>, em conformidade com a
              Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              2. Dados coletados
            </h2>
            <p className="mt-2">
              Coletamos apenas os dados necessários para processar seus pedidos
              e melhorar sua experiência:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Dados do pedido:</strong> nome completo, telefone /
                WhatsApp, endereço de entrega, cidade, itens escolhidos, forma
                de pagamento e observações.
              </li>
              <li>
                <strong>Login opcional com Google:</strong> quando você opta por
                entrar com sua conta Google em <em>Meus Pedidos</em>, recebemos
                apenas seu <strong>nome</strong>,{" "}
                <strong>endereço de e-mail</strong> e{" "}
                <strong>foto de perfil</strong> fornecidos pelo Google para
                identificar sua conta e exibir seu histórico de pedidos.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              3. Como usamos seus dados
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Preparar, confirmar e entregar seus pedidos corretamente.</li>
              <li>
                Exibir o acompanhamento em tempo real e o histórico na página{" "}
                <em>Meus Pedidos</em>.
              </li>
              <li>
                Preencher automaticamente seus dados de entrega em pedidos
                futuros quando você estiver conectado.
              </li>
              <li>
                Prestar atendimento e suporte relacionados ao pedido via
                WhatsApp.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              4. Compartilhamento e segurança
            </h2>
            <p className="mt-2">
              Não vendemos nem compartilhamos seus dados pessoais com terceiros
              para fins comerciais. Os dados são armazenados com segurança em
              infraestrutura de banco de dados protegida (Supabase / PostgreSQL)
              e cookies de sessão seguros.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              5. Seus direitos (LGPD)
            </h2>
            <p className="mt-2">
              Você pode solicitar a qualquer momento a consulta, correção ou
              exclusão dos seus dados cadastrais e do vínculo da sua conta
              entrando em contato conosco pelo WhatsApp oficial da pizzaria:{" "}
              <a
                href="https://wa.me/5583996444542"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#a6121a] underline"
              >
                (83) 99644-4542
              </a>
              .
            </p>
          </section>

          <div className="border-t border-[#efe2d0] pt-4 text-xs text-[#7a685e]">
            Veja também nossos{" "}
            <Link
              href="/termos"
              className="font-bold text-[#a6121a] hover:underline"
            >
              Termos de Serviço
            </Link>
            .
          </div>
        </article>
      </main>
    </div>
  );
}
