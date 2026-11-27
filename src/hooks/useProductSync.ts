import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Product } from "../types";

type ProductData = {
  rows: Product[];
  updatedAt: number;
  warning?: string;
};

export function useProductSync() {
  const [data, setData] = useState<ProductData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const started = useRef(false);

  const refresh = useCallback(async (loadCache = false) => {
    if (busy.current) return;
    busy.current = true;
    setIsLoading(true);
    setError("");
    try {
      if (loadCache) {
        try {
          const cached = await invoke<ProductData | null>("load_cached_products");
          if (cached) setData(cached);
        } catch {
          // A missing or damaged cache must never prevent an online refresh.
        }
      }
      const updated = await invoke<ProductData>("refresh_products");
      setData(updated);
    } catch (cause) {
      setError(String(cause || "Não foi possível atualizar os produtos."));
    } finally {
      busy.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // StrictMode replays effects during development; download only once per opening.
    if (started.current) return;
    started.current = true;
    void refresh(true);
  }, [refresh]);

  return {
    rows: data?.rows ?? [],
    updatedAt: data?.updatedAt,
    warning: data?.warning,
    isLoading,
    error,
    refresh: () => refresh(),
  };
}
