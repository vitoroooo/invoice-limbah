import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../lib/api";
import { formatRupiah } from "../lib/format";

interface Summary {
  count: number;
  total: number;
}

export default function Dashboard() {
  const [sales, setSales] = useState<Summary | null>(null);
  const [purchase, setPurchase] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<Summary>("/invoices/sales/summary"),
      api.get<Summary>("/invoices/purchase/summary"),
    ])
      .then(([s, p]) => {
        setSales(s.data);
        setPurchase(p.data);
      })
      .catch((e) => setErr(e instanceof Error ? e.message : "Gagal memuat ringkasan"));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      {err && <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{err}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="Penjualan Limbah (kepada peleburan)"
          summary={sales}
          color="bg-emerald-50 border-emerald-200"
          listLink="/invoices/sales"
          uploadLink="/upload/sales"
        />
        <Card
          title="Pembelian Limbah (dari pabrik)"
          summary={purchase}
          color="bg-sky-50 border-sky-200"
          listLink="/invoices/purchase"
          uploadLink="/upload/purchase"
        />
      </div>
    </div>
  );
}

function Card({
  title,
  summary,
  color,
  listLink,
  uploadLink,
}: {
  title: string;
  summary: Summary | null;
  color: string;
  listLink: string;
  uploadLink: string;
}) {
  return (
    <div className={`rounded-lg border p-5 ${color}`}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs uppercase text-slate-500">Jumlah Invoice</div>
          <div className="text-2xl font-bold">{summary?.count ?? "-"}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-500">Total Nilai</div>
          <div className="text-2xl font-bold">{formatRupiah(summary?.total ?? null)}</div>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Link
          to={uploadLink}
          className="rounded bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700"
        >
          Unggah Invoice
        </Link>
        <Link
          to={listLink}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-white"
        >
          Lihat Daftar
        </Link>
      </div>
    </div>
  );
}
