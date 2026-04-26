import { useEffect, useState } from "react";

import { api } from "../lib/api";
import type { Factory, ScrapType } from "../types";

export function useFactories() {
  const [items, setItems] = useState<Factory[]>([]);
  const reload = async () => {
    const { data } = await api.get<Factory[]>("/factories");
    setItems(data);
  };
  useEffect(() => {
    void reload();
  }, []);
  return { items, reload };
}

export function useScrapTypes() {
  const [items, setItems] = useState<ScrapType[]>([]);
  const reload = async () => {
    const { data } = await api.get<ScrapType[]>("/scrap-types");
    setItems(data);
  };
  useEffect(() => {
    void reload();
  }, []);
  return { items, reload };
}
