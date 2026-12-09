"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

export type CartItem = {
  uid?: string;
  pratoId: number;
  nome: string;
  preco: number;
  quantidade: number;
  imagem?: string | null;
  observacoes?: string;
  tamanho?: string; // P, M, G (opcional)
  adicionais?: Array<{ nome: string; preco: number }>;
  bordaId?: number;
  bordaNome?: string;
  bordaPreco?: number;
};

export type UpsellItem = {
  id: number;
  nome: string;
  preco: number;
  imagem?: string | null;
};

export type Settings = {
  aceitarPedidos: boolean;
  pedidoMinimo: number;
  taxaEntrega: number;
};

type CartContextType = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantidade" | "uid">, qtd?: number) => void;
  remove: (
    pratoId: number,
    tamanho?: string,
    observacoes?: string,
    uid?: string,
  ) => void;
  updateQty: (
    pratoId: number,
    qtd: number,
    tamanho?: string,
    observacoes?: string,
    uid?: string,
  ) => void;
  updateObs: (
    pratoId: number,
    obs: string,
    tamanho?: string,
    observacoesOriginais?: string,
    uid?: string,
  ) => void;
  clear: () => void;
  subtotal: number;
  total: number;
  settings: Settings;
  upsellBebidas: UpsellItem[];
  pratoImagens: Record<number, string>;
  lastAddTick: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const getItemKey = (
  item: Pick<CartItem, "pratoId" | "tamanho" | "observacoes">,
) => `${item.pratoId}-${item.tamanho || ""}-${(item.observacoes || "").trim()}`;

const matchesCartItem = (
  candidate: CartItem,
  target: {
    pratoId: number;
    tamanho?: string;
    observacoes?: string;
    uid?: string;
  },
) => {
  if (target.uid && candidate.uid) {
    return candidate.uid === target.uid;
  }
  return getItemKey(candidate) === getItemKey(target);
};

export function CartProvider({
  children,
  settings,
  upsellBebidas = [],
  pratoImagens = {},
}: {
  children: React.ReactNode;
  settings: Settings;
  upsellBebidas?: UpsellItem[];
  pratoImagens?: Record<number, string>;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [lastAddTick, setLastAddTick] = useState(0);
  const uidCounterRef = useRef(0);

  const nextUid = () => {
    uidCounterRef.current += 1;
    return `cart-item-${uidCounterRef.current}`;
  };

  // Importa itens enviados pelo botão "Pedir Novamente" da página /meus-pedidos
  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = window.sessionStorage.getItem("sabor_reorder_items");
      if (!raw) return;
      window.sessionStorage.removeItem("sabor_reorder_items");
    } catch {
      return;
    }

    let validos: CartItem[] = [];
    try {
      const parsed = JSON.parse(raw) as CartItem[];
      if (!Array.isArray(parsed) || parsed.length === 0) return;
      validos = parsed.filter(
        (item) =>
          item &&
          typeof item.pratoId === "number" &&
          typeof item.nome === "string" &&
          typeof item.preco === "number" &&
          item.preco > 0 &&
          typeof item.quantidade === "number" &&
          item.quantidade >= 1,
      );
    } catch {
      return;
    }

    if (validos.length === 0) return;

    const timer = window.setTimeout(() => {
      setItems((prev) => {
        const next = [...prev];
        for (const novo of validos) {
          const chave = getItemKey(novo);
          const idx = next.findIndex((p) => getItemKey(p) === chave);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantidade: next[idx].quantidade + novo.quantidade,
            };
          } else {
            next.push({ ...novo, uid: nextUid() });
          }
        }
        return next;
      });
      setLastAddTick((value) => value + 1);
      toast.success("Itens do pedido anterior adicionados ao carrinho!");
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const add: CartContextType["add"] = (item, qtd = 1) => {
    setLastAddTick((value) => value + 1);
    setItems((prev) => {
      const novaChave = getItemKey(item);
      const existente = prev.find((p) => getItemKey(p) === novaChave);
      if (existente) {
        return prev.map((p) =>
          getItemKey(p) === novaChave
            ? { ...p, quantidade: p.quantidade + qtd }
            : p,
        );
      }
      return [...prev, { ...item, uid: nextUid(), quantidade: qtd }];
    });
  };

  const remove = (
    pratoId: number,
    tamanho?: string,
    observacoes?: string,
    uid?: string,
  ) => {
    setItems((prev) =>
      prev.filter(
        (i) => !matchesCartItem(i, { pratoId, tamanho, observacoes, uid }),
      ),
    );
  };

  const updateQty = (
    pratoId: number,
    qtd: number,
    tamanho?: string,
    observacoes?: string,
    uid?: string,
  ) => {
    setItems((prev) =>
      prev.map((i) =>
        matchesCartItem(i, { pratoId, tamanho, observacoes, uid })
          ? { ...i, quantidade: Math.max(1, qtd) }
          : i,
      ),
    );
  };

  const updateObs = (
    pratoId: number,
    obs: string,
    tamanho?: string,
    observacoesOriginais?: string,
    uid?: string,
  ) => {
    setItems((prev) =>
      prev.map((i) =>
        matchesCartItem(i, {
          pratoId,
          tamanho,
          observacoes: observacoesOriginais,
          uid,
        })
          ? { ...i, observacoes: obs }
          : i,
      ),
    );
  };

  const clear = () => setItems([]);

  const subtotal = useMemo(
    () => items.reduce((acc, i) => acc + i.preco * i.quantidade, 0),
    [items],
  );
  const total = useMemo(
    () => subtotal + Number(settings.taxaEntrega || 0),
    [subtotal, settings.taxaEntrega],
  );

  const value = {
    items,
    add,
    remove,
    updateQty,
    updateObs,
    clear,
    subtotal,
    total,
    settings,
    upsellBebidas,
    pratoImagens,
    lastAddTick,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
