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
      <div className="mb-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Ringkasan</div>
        <h1 className="heading mt-1">Dashboard</h1>
      </div>
      {err && <div className="alert-error mb-4">{err}</div>}
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Penjualan Limbah" subtitle="kepada peleburan" summary={sales}
          listLink="/invoices/sales" uploadLink="/upload/sales" accent="text-victory" />
        <Card title="Pembelian Limbah" subtitle="dari pabrik" summary={purchase}
          listLink="/invoices/purchase" uploadLink="/upload/purchase" accent="text-gold" />
      </div>
    </div>
  );
}

interface CardProps {
  title: string;
  subtitle: string;
  summary: Summary | null;
  listLink: string;
  uploadLink: string;
  accent: string;
}

function Card({ title, subtitle, summary, listLink, uploadLink, accent }: CardProps) {
  return (
    <div className="card">
      <div className="mb-5">
        <div className={`text-[11px] font-bold uppercase tracking-[0.2em] ${accent}`}>{subtitle}</div>
        <h2 className="mt-1 text-lg font-semibold text-silver">{title}</h2>
      </div>
      <div className="grid grid-cols-2 gap-4 border-y border-graphite py-5">
        <div>
          <div className="label">Jumlah Invoice</div>
          <div className="mt-2 text-3xl font-semibold text-silver">{summary?.count ?? "—"}</div>
        </div>
        <div>
          <div className="label">Total Nilai</div>
          <div className="mt-2 text-3xl font-semibold text-silver">{formatRupiah(summary?.total ?? null)}</div>
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <Link to={uploadLink} className="btn-primary">Unggah Invoice</Link>
        <Link to={listLink} className="btn-secondary">Lihat Daftar</Link>
      </div>
    </div>
  );
}
