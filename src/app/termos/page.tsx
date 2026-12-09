import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Termos de Serviço | Sabor da Casa Pizzaria",
  description:
    "Termos de Serviço do cardápio digital da Sabor da Casa Pizzaria.",
};

export default function TermosPage() {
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
            <FileText className="h-7 w-7 text-[#ffd873]" />
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Termos de Serviço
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
              1. Aceitação dos termos
            </h2>
            <p className="mt-2">
              Ao acessar e realizar pedidos pelo cardápio digital da{" "}
              <strong>Sabor da Casa Pizzaria</strong> em{" "}
              <strong>pizzariasabordacasa.site</strong>, você concorda com os
              termos descritos nesta página.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              2. Pedidos, preços e disponibilidade
            </h2>
            <p className="mt-2">
              Os itens, sabores, tamanhos, bordas e valores exibidos no cardápio
              estão sujeitos à disponibilidade e ao horário de funcionamento da
              pizzaria. Após enviar o pedido pelo site, recomendamos a
              confirmação rápida pelo WhatsApp para agilizar o atendimento.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              3. Entregas e taxas
            </h2>
            <p className="mt-2">
              Realizamos entregas nas cidades atendidas (Nova Floresta-PB e
              Jaçanã-RN), com taxa de entrega informada de forma transparente
              antes da finalização do pedido. O tempo médio estimado de entrega
              pode variar conforme a demanda do dia.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              4. Conta do cliente (Login com Google)
            </h2>
            <p className="mt-2">
              O login com Google é opcional e serve exclusivamente para salvar o
              histórico de pedidos, facilitar o preenchimento de endereço e
              acompanhar o andamento das entregas em <em>Meus Pedidos</em>. Você
              pode encerrar sua sessão a qualquer momento.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[#7f0b10] sm:text-lg">
              5. Contato e suporte
            </h2>
            <p className="mt-2">
              Para dúvidas, cancelamentos ou suporte sobre pedidos, fale conosco
              pelo WhatsApp:{" "}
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
            Leia também nossa{" "}
            <Link
              href="/privacidade"
              className="font-bold text-[#a6121a] hover:underline"
            >
              Política de Privacidade
            </Link>
            .
          </div>
        </article>
      </main>
    </div>
  );
}
