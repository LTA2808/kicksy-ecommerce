"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
const CART_STORAGE_KEY = "kicksy-demo-cart-v1";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const legacySlugToUuid: Record<string, string> = {
  "court-shift-low": "11111111-1111-4111-8111-111111111101",
  "trackline-runner": "11111111-1111-4111-8111-111111111102",
  "everyday-pace": "11111111-1111-4111-8111-111111111104",
  "city-loop-classic": "11111111-1111-4111-8111-111111111105",
  "night-route-runner": "11111111-1111-4111-8111-111111111106",
};

type CartResult =
  | "added"
  | "already-added"
  | "unavailable"
  | "missing"
  | "limit-reached"
  | "not-ready";

type ParsedCart = {
  productIds: string[];
  recovered: boolean;
};

type CartSnapshot = {
  productIds: string[];
  isHydrated: boolean;
  storageWarning: boolean;
  recoveryNotice: string | null;
  lastDemoOrder: DemoOrderConfirmation | null;
};

export type DemoOrderConfirmation = {
  reference: string;
};

type CartStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => CartSnapshot;
  getServerSnapshot: () => CartSnapshot;
  hydrate: () => void;
  persist: () => void;
  addToCart: (productId: string, demoCartEnabled: boolean) => CartResult;
  removeFromCart: (productId: string) => void;
  completeDemoOrder: (reference: string) => boolean;
};

type CartContextValue = CartSnapshot & {
  itemCount: number;
  addToCart: CartStore["addToCart"];
  removeFromCart: CartStore["removeFromCart"];
  completeDemoOrder: CartStore["completeDemoOrder"];
};

const initialSnapshot: CartSnapshot = {
  productIds: [],
  isHydrated: false,
  storageWarning: false,
  recoveryNotice: null,
  lastDemoOrder: null,
};

const CartContext = createContext<CartContextValue | null>(null);

function parseStoredCart(raw: string | null): ParsedCart {
  if (raw === null) {
    return { productIds: [], recovered: false };
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { productIds: [], recovered: true };
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { productIds: [], recovered: true };
  }

  const savedCart = value as Record<string, unknown>;
  if (savedCart.version !== 1 || !Array.isArray(savedCart.productIds)) {
    return { productIds: [], recovered: true };
  }

  let migratedLegacyId = false;
  const validIds = savedCart.productIds.flatMap((id) => {
    if (typeof id !== "string") {
      return [];
    }

    if (UUID_PATTERN.test(id)) {
      return [id];
    }

    const legacyUuid = legacySlugToUuid[id];
    if (!legacyUuid) {
      return [];
    }

    migratedLegacyId = true;
    return [legacyUuid];
  });
  const uniqueIds = [...new Set(validIds)].slice(0, 20);

  return {
    productIds: uniqueIds,
    recovered:
      migratedLegacyId || uniqueIds.length !== savedCart.productIds.length,
  };
}

function createCartStore(): CartStore {
  let snapshot = initialSnapshot;
  let persistenceBlocked = false;
  const listeners = new Set<() => void>();

  function update(next: Partial<CartSnapshot>) {
    snapshot = { ...snapshot, ...next };
    listeners.forEach((listener) => listener());
  }

  function replaceProductIds(productIds: string[]) {
    update({ productIds });
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      return snapshot;
    },
    getServerSnapshot() {
      return initialSnapshot;
    },
    hydrate() {
      if (snapshot.isHydrated) {
        return;
      }

      let restoredCart: ParsedCart = { productIds: [], recovered: false };
      let storageWarning = false;
      try {
        restoredCart = parseStoredCart(
          window.localStorage.getItem(CART_STORAGE_KEY),
        );
      } catch {
        persistenceBlocked = true;
        storageWarning = true;
      }

      update({
        productIds: restoredCart.productIds,
        isHydrated: true,
        storageWarning,
        recoveryNotice: restoredCart.recovered
          ? "An outdated or invalid saved demo-cart entry was removed."
          : null,
      });
    },
    persist() {
      if (!snapshot.isHydrated || persistenceBlocked) {
        return;
      }

      try {
        window.localStorage.setItem(
          CART_STORAGE_KEY,
          JSON.stringify({ version: 1, productIds: snapshot.productIds }),
        );
      } catch {
        persistenceBlocked = true;
        update({ storageWarning: true });
      }
    },
    addToCart(productId, demoCartEnabled) {
      if (!snapshot.isHydrated) {
        return "not-ready";
      }

      if (!UUID_PATTERN.test(productId)) {
        return "missing";
      }
      if (!demoCartEnabled) {
        return "unavailable";
      }
      if (snapshot.productIds.includes(productId)) {
        return "already-added";
      }
      if (snapshot.productIds.length >= 20) {
        return "limit-reached";
      }

      replaceProductIds([...snapshot.productIds, productId]);
      return "added";
    },
    removeFromCart(productId) {
      replaceProductIds(snapshot.productIds.filter((id) => id !== productId));
    },
    completeDemoOrder(reference) {
      if (!/^DEMO-[A-F0-9]{12}$/.test(reference)) {
        return false;
      }

      update({
        lastDemoOrder: { reference },
        productIds: [],
      });
      return true;
    },
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(createCartStore);
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  useEffect(() => {
    store.hydrate();
  }, [store]);

  useEffect(() => {
    store.persist();
  }, [snapshot.isHydrated, snapshot.productIds, store]);

  const value = useMemo<CartContextValue>(
    () => ({
      ...snapshot,
      itemCount: snapshot.productIds.length,
      addToCart: store.addToCart,
      removeFromCart: store.removeFromCart,
      completeDemoOrder: store.completeDemoOrder,
    }),
    [snapshot, store],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useDemoCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useDemoCart must be used within a CartProvider.");
  }
  return context;
}
