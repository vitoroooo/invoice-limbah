import { useEffect, useState } from "react";

import type { FilterState } from "../components/invoices/InvoiceFilters";
import { api, apiErrorMessage } from "../lib/api";
import type { Invoice, InvoiceKind } from "../types";

const EMPTY_FILTER: FilterState = {
  factoryId: "",
  scrapTypeId: "",
  startDate: "",
  endDate: "",
  q: "",
};

export function useInvoiceList(kind: InvoiceKind) {
  const [items, setItems] = useState<Invoice[]>([]);
  const [filter, setFilter] = useState<FilterState>(EMPTY_FILTER);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    setErr(null);
    try {
      const params: Record<string, string> = {};
      if (filter.factoryId) params.factory_id = String(filter.factoryId);
      if (filter.scrapTypeId) params.scrap_type_id = String(filter.scrapTypeId);
      if (filter.startDate) params.start_date = filter.startDate;
      if (filter.endDate) params.end_date = filter.endDate;
      if (filter.q) params.q = filter.q;
      const { data } = await api.get<Invoice[]>(`/invoices/${kind}`, { params });
      setItems(data);
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal memuat data"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  async function remove(id: number) {
    if (!confirm("Hapus invoice ini?")) return;
    try {
      await api.delete(`/invoices/${kind}/${id}`);
      await reload();
    } catch (e) {
      alert(apiErrorMessage(e, "Gagal menghapus"));
    }
  }

  return { items, filter, setFilter, loading, err, reload, remove };
}
