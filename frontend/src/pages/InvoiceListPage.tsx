import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api, apiErrorMessage } from "../lib/api";
import { formatDateID, formatRupiah } from "../lib/format";
import type { Factory, Invoice, InvoiceKind, ScrapType } from "../types";

const KIND_LABEL: Record<InvoiceKind, string> = {
  sales: "Penjualan Limbah",
  purchase: "Pembelian Limbah",
};

export default function InvoiceListPage() {
  const params = useParams<{ kind: InvoiceKind }>();
  const kind = (params.kind ?? "sales") as InvoiceKind;

  const [items, setItems] = useState<Invoice[]>([]);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [scrapTypes, setScrapTypes] = useState<ScrapType[]>([]);
  const [filterFactory, setFilterFactory] = useState<number | "">("");
  const [filterScrapType, setFilterScrapType] = useState<number | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.get<Factory[]>("/factories").then((r) => setFactories(r.data));
    api.get<ScrapType[]>("/scrap-types").then((r) => setScrapTypes(r.data));
  }, []);

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      const params: Record<string, string> = {};
      if (filterFactory) params.factory_id = String(filterFactory);
      if (filterScrapType) params.scrap_type_id = String(filterScrapType);
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (q) params.q = q;
      const { data } = await api.get<Invoice[]>(`/invoices/${kind}`, { params });
      setItems(data);
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal memuat data"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  async function onDelete(id: number) {
    if (!confirm("Hapus invoice ini?")) return;
    try {
      await api.delete(`/invoices/${kind}/${id}`);
      await load();
    } catch (e) {
      alert(apiErrorMessage(e, "Gagal menghapus"));
    }
  }

  const total = useMemo(
    () => items.reduce((sum, it) => sum + Number(it.total_amount || 0), 0),
    [items],
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Daftar Invoice — {KIND_LABEL[kind]}</h1>
        <Link
          to={`/upload/${kind}`}
          className="rounded bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
        >
          + Unggah Invoice
        </Link>
      </div>

      <div className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-5">
        <label className="block">
          <span className="text-xs">Pabrik</span>
          <select
            value={filterFactory}
            onChange={(e) => setFilterFactory(e.target.value ? Number(e.target.value) : "")}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
          >
            <option value="">Semua</option>
            {factories.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs">Jenis Limbah</span>
          <select
            value={filterScrapType}
            onChange={(e) => setFilterScrapType(e.target.value ? Number(e.target.value) : "")}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
          >
            <option value="">Semua</option>
            {scrapTypes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs">Tanggal mulai</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs">Tanggal akhir</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs">Cari nomor invoice</span>
          <div className="mt-1 flex gap-1">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full rounded border border-slate-300 px-2 py-1.5"
            />
            <button
              onClick={() => void load()}
              type="button"
              className="rounded bg-slate-800 px-3 text-white hover:bg-slate-900"
            >
              Cari
            </button>
          </div>
        </label>
      </div>

      {err && <div className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{err}</div>}

      <div className="overflow-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-left text-xs uppercase text-slate-600">
            <tr>
              <th className="px-3 py-2">No. Invoice</th>
              <th className="px-3 py-2">Tanggal</th>
              <th className="px-3 py-2">Pabrik</th>
              <th className="px-3 py-2">Jenis Limbah</th>
              <th className="px-3 py-2 text-right">Total</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                  Memuat...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                  Belum ada invoice. Klik "Unggah Invoice" untuk menambahkan.
                </td>
              </tr>
            ) : (
              items.map((it) => (
                <tr key={it.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-mono text-xs">{it.invoice_number}</td>
                  <td className="px-3 py-2">{formatDateID(it.invoice_date)}</td>
                  <td className="px-3 py-2">{it.factory.name}</td>
                  <td className="px-3 py-2">{it.scrap_type?.name ?? "-"}</td>
                  <td className="px-3 py-2 text-right">{formatRupiah(it.total_amount)}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs ${
                        it.is_verified
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {it.is_verified ? "Diverifikasi" : "Belum"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      onClick={() => void onDelete(it.id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {items.length > 0 && (
            <tfoot className="bg-slate-50 font-semibold">
              <tr>
                <td colSpan={4} className="px-3 py-2 text-right">
                  Total
                </td>
                <td className="px-3 py-2 text-right">{formatRupiah(total)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
