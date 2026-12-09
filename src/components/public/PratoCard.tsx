"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Heart, Star } from "lucide-react";
import { ProductDetailDialog } from "./ProductDetailDialog";
import { FlameBadgeIcon, GlossyHeartIcon } from "./FestiveDecorations";

type IngredienteTag = {
  ingrediente: { id: number; nome: string; alergenico: boolean };
};
type TamanhoType = { tamanho: string; preco: number };
type BordaExtraOption = { id: number; nome: string; preco: number };

type PratoCardProps = {
  prato: {
    id: number;
    nome: string;
    descricao: string | null;
    preco: number | string;
    imagem: string | null;
    ativo: boolean;
    destaque: boolean;
    ingredientes: IngredienteTag[];
    tamanhos?: TamanhoType[];
    rating?: { avg: number; count: number };
  };
  categoria: {
    id: number;
    nome: string;
    descricao: string | null;
  };
  bordasExtras: BordaExtraOption[];
  animationDelay?: number;
  cardIndex?: number;
  isFavorite?: boolean;
  onToggleFavorite?: (pratoId: number) => void;
};

const PratoCardComponent = ({
  prato,
  categoria,
  bordasExtras,
  animationDelay = 0,
  cardIndex,
  isFavorite,
  onToggleFavorite,
}: PratoCardProps) => {
  const [detailOpen, setDetailOpen] = useState(false);
  const [localFavorite, setLocalFavorite] = useState(false);
  const [heartBurst, setHeartBurst] = useState(0);
  const [plusPulse, setPlusPulse] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [imagemComErro, setImagemComErro] = useState<string | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const imageSrc =
    prato.imagem && imagemComErro !== prato.imagem
      ? prato.imagem
      : "/img/pizzas/placeholder-pizza.svg";
  const favorite = isFavorite ?? localFavorite;
  const delayClass =
    animationDelay <= 0
      ? ""
      : animationDelay <= 90
        ? "anim-d-90"
        : animationDelay <= 135
          ? "anim-d-135"
          : animationDelay <= 180
            ? "anim-d-180"
            : animationDelay <= 225
              ? "anim-d-225"
              : "anim-d-240";

  // Festive badge & title accent using crisp illustrated icons
  const festiveBadge =
    cardIndex === 0
      ? {
          kind: "heart" as const,
          label: "Favorito do Papai Noel",
          tone: "bg-[#fff3d6] text-[#9b4400]",
        }
      : cardIndex === 1
        ? {
            kind: "flame" as const,
            label: "Mais Pedido nas Festas",
            tone: "bg-[#ffedd5] text-[#9a3412]",
          }
        : prato.destaque
          ? {
              kind: "sparkle" as const,
              label: "Especial de Natal",
              tone: "bg-[#fff3d6] text-[#9b4400]",
            }
          : null;

  const festiveTitleIcon =
    cardIndex === 0
      ? "tree"
      : cardIndex === 1 || prato.destaque
        ? "sparkle"
        : null;

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const triggerFavorite = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    if (onToggleFavorite) {
      onToggleFavorite(prato.id);
    } else {
      setLocalFavorite((value) => !value);
    }
    setHeartBurst((value) => value + 1);
  };

  const handleOpenDetail = () => {
    setPlusPulse(true);
    window.setTimeout(() => setPlusPulse(false), 280);
    setDetailOpen(true);
  };

  return (
    <>
      <article
        ref={cardRef}
        className={`group relative overflow-hidden rounded-2xl border border-[#ece2d6] bg-white shadow-[0_6px_20px_rgba(68,35,20,0.07)] transition duration-250 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(68,35,20,0.13)] active:scale-[0.99] ${
          isVisible ? "anim-fade-up" : "opacity-0 translate-y-4 scale-98"
        } ${delayClass}`}
      >
        <button
          type="button"
          data-testid={`produto-${prato.id}`}
          aria-label={`Ver detalhes de ${prato.nome}`}
          onClick={handleOpenDetail}
          className="grid min-h-[144px] w-full cursor-pointer grid-cols-[38%_1fr] text-left sm:min-h-[164px] sm:grid-cols-[200px_1fr]"
        >
          <div className="relative overflow-hidden bg-[#fff3e2]">
            <img
              src={imageSrc}
              alt={prato.nome}
              className={`h-full w-full transition duration-300 group-hover:scale-[1.04] ${
                imageSrc === "/img/pizzas/placeholder-pizza.svg"
                  ? "object-contain p-5"
                  : "object-cover"
              }`}
              loading="lazy"
              onError={() => {
                if (prato.imagem) setImagemComErro(prato.imagem);
              }}
            />
          </div>

          <div className="flex min-w-0 flex-col p-3.5 sm:p-4">
            <div className="pr-8">
              {festiveBadge && (
                <span
                  className={`mb-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-tight sm:text-[11px] ${festiveBadge.tone}`}
                >
                  {festiveBadge.kind === "heart" && (
                    <GlossyHeartIcon className="h-3 w-3 shrink-0" />
                  )}
                  {festiveBadge.kind === "flame" && (
                    <FlameBadgeIcon className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {festiveBadge.kind === "sparkle" && (
                    <Image
                      src="/img/natal/brilhos-dourados.webp"
                      alt=""
                      width={212}
                      height={205}
                      aria-hidden="true"
                      className="h-3.5 w-auto shrink-0"
                    />
                  )}
                  <span>{festiveBadge.label}</span>
                </span>
              )}

              <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug text-[#1f1211] sm:text-xl">
                {prato.nome}
                {festiveTitleIcon === "tree" && (
                  <Image
                    src="/img/natal/arvore-natal.webp"
                    alt=""
                    width={179}
                    height={232}
                    aria-hidden="true"
                    className="ml-1 inline-block h-4 w-auto -translate-y-0.5 sm:h-5"
                  />
                )}
                {festiveTitleIcon === "sparkle" && (
                  <Image
                    src="/img/natal/brilhos-dourados.webp"
                    alt=""
                    width={212}
                    height={205}
                    aria-hidden="true"
                    className="ml-1 inline-block h-4 w-auto -translate-y-0.5 sm:h-5"
                  />
                )}
              </h3>

              <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-[#6f6461] sm:mt-1 sm:text-sm sm:leading-5">
                {prato.descricao || "Receita especial da casa."}
              </p>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#756965] sm:text-xs">
              {prato.tamanhos?.length ? <span>Grande | 8 fatias</span> : null}
              <span className="inline-flex items-center gap-1 font-semibold text-[#5a4e4a]">
                <Star className="h-3.5 w-3.5 fill-[#f7b500] text-[#f7b500]" />
                {prato.rating?.avg ? prato.rating.avg.toFixed(1) : "4.8"}
              </span>
            </div>

            <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
              <div className="min-w-0">
                <p className="text-xs font-extrabold leading-tight text-[#b81119] sm:text-sm">
                  {prato.tamanhos?.length
                    ? "Escolha seu tamanho"
                    : "Peça do seu jeito"}
                </p>
                <p className="mt-0.5 hidden text-[11px] font-medium text-[#8a7771] sm:block">
                  Toque para ver os detalhes
                </p>
              </div>

              {/* Real cleaned 3D red '+' button with golden gift bow */}
              <span
                className={`relative -mb-1 -mr-1 inline-flex shrink-0 items-center justify-center transition duration-200 group-hover:scale-105 ${
                  plusPulse ? "anim-soft-bounce" : ""
                }`}
              >
                <Image
                  src="/img/natal/botao-adicionar-natal.webp"
                  alt=""
                  width={223}
                  height={232}
                  aria-hidden="true"
                  className="h-11 w-auto select-none drop-shadow-[0_4px_8px_rgba(143,10,17,0.28)] sm:h-12"
                />
              </span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={triggerFavorite}
          className="absolute right-3 top-3 z-10 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/90 text-[#867973] transition hover:bg-[#fff3f3] hover:text-[#b81119]"
          aria-label={`Favoritar ${prato.nome}`}
        >
          <Heart
            className={`h-5 w-5 ${
              favorite ? "fill-[#d71920] text-[#d71920]" : ""
            } ${heartBurst > 0 ? "anim-heart-pop" : ""}`}
          />
          {heartBurst > 0 &&
            [0, 1, 2, 3].map((index) => (
              <span
                key={`${heartBurst}-${index}`}
                className={`pointer-events-none absolute text-[10px] text-[#d71920] anim-heart-float heart-particle-${index}`}
              >
                ❤
              </span>
            ))}
        </button>
      </article>

      <ProductDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        categoriaNome={categoria.nome}
        prato={prato}
        bordasExtras={bordasExtras}
      />
    </>
  );
};

export const PratoCard = memo(PratoCardComponent);
