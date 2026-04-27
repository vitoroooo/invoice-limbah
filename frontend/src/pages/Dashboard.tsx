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
      <h1 className="heading mb-5">Dashboard</h1>
      {err && <div className="alert-error mb-4">{err}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Penjualan" summary={sales} listLink="/invoices/sales"
          uploadLink="/upload/sales" accent="text-victory" />
        <Card title="Pembelian" summary={purchase} listLink="/invoices/purchase"
          uploadLink="/upload/purchase" accent="text-gold" />
      </div>
    </div>
  );
}

interface CardProps {
  title: string;
  summary: Summary | null;
  listLink: string;
  uploadLink: string;
  accent: string;
}

function Card({ title, summary, listLink, uploadLink, accent }: CardProps) {
  return (
    <div className="card">
      <h2 className={`text-base font-semibold ${accent}`}>{title}</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 border-y border-graphite py-4">
        <div>
          <div className="label">Invoice</div>
          <div className="mt-1 text-2xl font-semibold text-silver md:text-3xl">{summary?.count ?? "—"}</div>
        </div>
        <div>
          <div className="label">Total</div>
          <div className="mt-1 text-xl font-semibold text-silver md:text-2xl">{formatRupiah(summary?.total ?? null)}</div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={uploadLink} className="btn-primary">Unggah</Link>
        <Link to={listLink} className="btn-secondary">Daftar</Link>
      </div>
    </div>
  );
}
