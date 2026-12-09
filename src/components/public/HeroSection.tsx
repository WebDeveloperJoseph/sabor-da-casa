"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Pizza,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  X,
} from "lucide-react";
import { GiftBoxIllustration } from "./FestiveDecorations";

type Props = {
  isOpenNow: boolean;
};

export function HeroSection({ isOpenNow }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contaUsuario, setContaUsuario] = useState<{
    nome: string;
    avatarUrl: string | null;
  } | null>(null);

  useEffect(() => {
    let ativo = true;
    fetch("/api/cliente/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ativo || !data?.authenticated || !data?.user) return;
        setContaUsuario({
          nome: data.user.nome || "Minha conta",
          avatarUrl: data.user.avatarUrl || null,
        });
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="relative overflow-x-clip">
      {/* 1. Top Crimson Festive Bar */}
      <div className="relative overflow-hidden bg-linear-to-b from-[#8c0a11] via-[#a31018] to-[#870910] text-white">
        {/* Soft bokeh snow dots & warm radial glow */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute left-1/2 top-2 h-36 w-96 -translate-x-1/2 rounded-full bg-[#e32b34]/20 blur-3xl" />
          <span className="anim-twinkle absolute left-[4%] bottom-4 h-2 w-2 rounded-full bg-white/75 blur-[1px]" />
          <span className="anim-twinkle-slow absolute left-[12%] top-[56%] h-1.5 w-1.5 rounded-full bg-white/45 blur-[0.5px]" />
          <span className="anim-twinkle absolute left-[41%] top-[24%] h-1.5 w-1.5 rounded-full bg-[#ffe8a8]/65" />
          <span className="anim-twinkle-slow absolute right-[14%] bottom-6 h-2 w-2 rounded-full bg-white/55 blur-[1px]" />
          <span className="anim-twinkle absolute right-[28%] top-[22%] h-1 w-1 rounded-full bg-white/60" />
          <span className="anim-twinkle-slow absolute right-[7%] bottom-3 h-1.5 w-1.5 rounded-full bg-[#ffe8a8]/45" />
        </div>

        {/* Full-width snow + pine + holly + warm fairy lights garland image */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center"
          aria-hidden="true"
        >
          {/* Subtle top snow fallback strip for ultra-wide monitors */}
          <div className="absolute inset-x-0 top-0 h-2 bg-linear-to-b from-[#eef5fc] to-transparent opacity-90 2xl:block hidden" />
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

        <div className="relative z-20 mx-auto max-w-5xl px-3.5 pb-6 pt-11 sm:px-6 sm:pb-7 sm:pt-14">
          <div className="anim-fade-up anim-d-70 flex items-center justify-between gap-2">
            {/* Left Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu de navegação"
              className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 bg-linear-to-b from-[#d2212b] to-[#b1131c] text-white shadow-[0_4px_14px_rgba(65,4,8,0.45)] transition hover:brightness-110 active:scale-95 sm:h-12 sm:w-12"
            >
              <Menu className="h-5 w-5 sm:h-5.5 sm:w-5.5" strokeWidth={1.9} />
            </button>

            {/* Center Logo with Illustrated Santa Hat + Brand Lockup */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative shrink-0">
                {/* Warm golden radial halo behind logo */}
                <div
                  className="pointer-events-none absolute -inset-2 rounded-full bg-[#ffd670]/30 blur-md"
                  aria-hidden="true"
                />

                {/* Tiny 4-point gold sparkles around logo ring */}
                <span
                  aria-hidden="true"
                  className="anim-sparkle pointer-events-none absolute -right-1 top-1 z-20 text-[11px] leading-none text-[#ffe89a] drop-shadow"
                >
                  ✦
                </span>
                <span
                  aria-hidden="true"
                  className="anim-twinkle pointer-events-none absolute -left-1 bottom-1 z-20 text-[10px] leading-none text-[#ffd966] drop-shadow"
                >
                  ✦
                </span>

                {/* Illustrated Santa Hat perched on top-left of logo */}
                <Image
                  src="/img/natal/gorro-natal.webp"
                  alt=""
                  width={344}
                  height={262}
                  priority
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 -top-4 z-30 h-auto w-[62px] select-none drop-shadow-[0_3px_6px_rgba(50,4,6,0.4)] sm:-left-5 sm:-top-5 sm:w-[76px]"
                />

                {/* Circular Logo */}
                <div className="anim-logo-breathe anim-d-160 relative z-10 h-[62px] w-[62px] overflow-hidden rounded-full border-[3.5px] border-white bg-[#8f0a10] shadow-[0_6px_20px_rgba(45,3,6,0.45)] sm:h-[76px] sm:w-[76px]">
                  <Image
                    src="/img/logo-sabor-red.jpeg"
                    alt="Sabor da Casa Pizzaria"
                    fill
                    priority
                    sizes="76px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="text-left leading-none">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#f7dca0] sm:text-xs">
                  Pizzaria Artesanal
                </p>
                <div className="mt-1 text-[22px] font-semibold tracking-tight text-white drop-shadow-[0_2px_4px_rgba(60,4,8,0.45)] sm:text-[32px]">
                  Sabor da Casa
                </div>
                <div className="mt-0.5 text-[15px] font-semibold italic tracking-wide text-[#f9cb5c] sm:text-xl">
                  Pizzaria
                </div>
              </div>
            </div>

            {/* Right Account Button */}
            <Link
              href="/meus-pedidos"
              className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-white/35 bg-linear-to-b from-[#d2212b] to-[#b1131c] text-white shadow-[0_4px_14px_rgba(65,4,8,0.45)] transition hover:brightness-110 active:scale-95 sm:h-12 sm:w-12"
              aria-label={
                contaUsuario
                  ? `Meus pedidos (${contaUsuario.nome})`
                  : "Meus pedidos"
              }
              title={contaUsuario ? contaUsuario.nome : "Meus pedidos"}
            >
              {contaUsuario?.avatarUrl ? (
                <Image
                  src={contaUsuario.avatarUrl}
                  alt={contaUsuario.nome}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              ) : (
                <User
                  className="h-5 w-5 sm:h-5.5 sm:w-5.5"
                  strokeWidth={1.9}
                />
              )}
              {contaUsuario && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-[1.5px] border-white bg-[#22c55e]"
                />
              )}
            </Link>
          </div>
        </div>

        {/* Metallic gold trim separator */}
        <div className="relative z-20 h-[3px] w-full bg-linear-to-r from-[#b8862d] via-[#fae39c] to-[#b8862d]" />
      </div>

      {/* 2. Warm Cream / Champagne Headline Band */}
      <div className="relative overflow-hidden bg-linear-to-b from-[#fbf0d5] via-[#f9eccd] to-[#f4e2bc] px-4 pb-13 pt-5 text-center sm:pb-15 sm:pt-7">
        {/* Soft golden glow */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute left-1/4 top-1 h-24 w-28 rounded-full bg-[#ffe08a]/30 blur-2xl" />
          <div className="absolute right-1/4 top-2 h-24 w-28 rounded-full bg-[#ffe08a]/30 blur-2xl" />
        </div>

        <div className="anim-fade-up anim-d-120 relative z-10 mx-auto max-w-3xl">
          <h1 className="mx-auto flex justify-center">
            <Image
              src="/img/natal/titulo-natal.webp"
              alt="O sabor do Natal na sua mesa!"
              width={936}
              height={72}
              priority
              sizes="(max-width: 640px) 92vw, 600px"
              className="h-auto w-full max-w-[350px] select-none min-[400px]:max-w-[390px] sm:max-w-[540px] md:max-w-[600px]"
            />
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-xs font-medium text-[#4c2e1f] sm:mt-2.5 sm:text-base">
            Pizza quentinha, pedido fácil. Celebre com a Sabor da Casa!
          </p>
        </div>
      </div>

      {/* 3. Deep Crimson Strip + Overlapping Warm-White Status Card */}
      <div className="relative bg-linear-to-b from-[#8f0c12] via-[#84090e] to-[#70060b] pb-4 pt-12 text-white shadow-[0_6px_18px_rgba(95,7,10,0.22)] sm:pb-5 sm:pt-14">
        {/* Floating Warm-White Status Card straddling cream & crimson */}
        <div className="anim-fade-up anim-d-180 absolute inset-x-0 -top-9 z-20 mx-auto max-w-2xl px-3.5 sm:-top-10 sm:px-5">
          <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#ebd9bc] bg-[#fffdf8] text-[#2b1212] shadow-[0_8px_24px_rgba(74,10,12,0.18)]">
            <div className="flex items-center gap-2.5 border-r border-[#e8dfd0] px-3.5 py-3 sm:gap-3.5 sm:px-5 sm:py-3.5">
              <Clock
                className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${
                  isOpenNow ? "text-[#1e7a3d]" : "text-[#a6141b]"
                }`}
                strokeWidth={1.85}
              />
              <div className="min-w-0">
                <p
                  className={`truncate text-xs font-extrabold sm:text-[15px] ${
                    isOpenNow ? "text-[#1b7338]" : "text-[#9a0a10]"
                  }`}
                >
                  {isOpenNow
                    ? "Aberto agora • Boas Festas!"
                    : "Fechado agora • Boas Festas!"}
                </p>
                <p className="truncate text-[11px] font-medium text-[#64554d] sm:text-xs">
                  {isOpenNow ? "Atendemos até 22:00" : "Atendemos às 17:00"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-3 sm:gap-3.5 sm:px-5 sm:py-3.5">
              <Truck
                className="h-6 w-6 shrink-0 text-[#a6141b] sm:h-7 sm:w-7"
                strokeWidth={1.85}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#1f1211] sm:text-[15px]">
                  30-45 min
                </p>
                <p className="truncate text-[11px] font-medium text-[#64554d] sm:text-xs">
                  Entrega rápida
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Frosted Crimson Info Pills with golden outline icons */}
        <div className="anim-fade-up anim-d-240 mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 px-3 sm:gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2cf88]/45 bg-[#a6161e]/60 px-3 py-1 text-[11px] font-medium text-[#fff6e5] backdrop-blur-xs sm:px-4 sm:py-1.5 sm:text-xs">
            <MapPin
              className="h-3.5 w-3.5 text-[#f7d58b]"
              strokeWidth={1.9}
            />
            Entrega em Nova Floresta
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2cf88]/45 bg-[#a6161e]/60 px-3 py-1 text-[11px] font-medium text-[#fff6e5] backdrop-blur-xs sm:px-4 sm:py-1.5 sm:text-xs">
            <MapPin
              className="h-3.5 w-3.5 text-[#f7d58b]"
              strokeWidth={1.9}
            />
            Entrega em Jaçanã-RN
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2cf88]/45 bg-[#a6161e]/60 px-3 py-1 text-[11px] font-medium text-[#fff6e5] backdrop-blur-xs sm:px-4 sm:py-1.5 sm:text-xs">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[#f7d58b]"
              strokeWidth={1.9}
            />
            Pedido Seguro
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2cf88]/55 bg-[#ab1820]/75 px-3 py-1 text-[11px] font-semibold text-[#fff7e2] backdrop-blur-xs sm:px-4 sm:py-1.5 sm:text-xs">
            <Package
              className="h-3.5 w-3.5 text-[#f7d58b]"
              strokeWidth={1.9}
            />
            <span>Frete Grátis nas Festas</span>
            <GiftBoxIllustration className="h-4 w-4 shrink-0" />
          </span>
        </div>

        {/* Thin metallic gold bottom trim separating hero from menu */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-linear-to-r from-[#b8862d] via-[#fae39c] to-[#b8862d]" />
      </div>

      {/* Festive Slide-Over Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-[#fffaf2] text-[#261413] shadow-2xl">
            <div className="relative bg-linear-to-br from-[#8c070d] to-[#b5121a] px-5 pb-5 pt-6 text-white">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Fechar menu"
                className="absolute right-3 top-3 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#ffd873]">
                Boas Festas
              </p>
              <h2 className="mt-1 text-xl font-black">Sabor da Casa</h2>
              <p className="text-xs text-white/85">
                Pizzaria Artesanal • Cardápio Digital
              </p>
            </div>

            <nav className="flex-1 space-y-1 p-3">
              <button
                type="button"
                onClick={() => scrollToSection("cardapio")}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold text-[#2b1514] transition hover:bg-[#fcefd8]"
              >
                <Sparkles className="h-4 w-4 text-[#b50e16]" />
                Especiais de Natal & Cardápio
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  const btn = document.querySelector<HTMLButtonElement>(
                    '[data-testid="monte-sua-pizza"]',
                  );
                  btn?.click();
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold text-[#2b1514] transition hover:bg-[#fcefd8]"
              >
                <Pizza className="h-4 w-4 text-[#b50e16]" />
                Monte sua Pizza de Natal
              </button>

              <Link
                href="/meus-pedidos"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold text-[#2b1514] transition hover:bg-[#fcefd8]"
              >
                <ShoppingBag className="h-4 w-4 text-[#b50e16]" />
                Meus Pedidos
              </Link>

              <a
                href="https://wa.me/5583996444542"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold text-[#176f37] transition hover:bg-[#eaf7ef]"
              >
                <MessageCircle className="h-4 w-4" />
                Falar no WhatsApp
              </a>
            </nav>

            <div className="border-t border-[#efe2d0] p-4 text-xs text-[#6d5d56]">
              <p className="font-bold text-[#7f0a0f]">Horário de Atendimento</p>
              <p className="mt-1">Seg, Qua, Qui e Sex: 18:00 às 22:00</p>
              <p>Sáb e Dom: 17:00 às 23:00 • Terça fechado</p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
