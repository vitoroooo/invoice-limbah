import { formatDateID, formatRupiah } from "../../lib/format";
import type { Invoice } from "../../types";

interface Props {
  items: Invoice[];
  loading: boolean;
  onDelete: (id: number) => void;
}

export default function InvoiceTable({ items, loading, onDelete }: Props) {
  const total = items.reduce((sum, it) => sum + Number(it.total_amount || 0), 0);

  return (
    <div className="overflow-auto rounded-xl border border-graphite bg-shield shadow-elev">
      <table className="min-w-full text-sm text-silver">
        <thead className="bg-graphite/40 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-platinum">
          <tr>
            <th className="px-4 py-3">No. Invoice</th>
            <th className="px-4 py-3">Tanggal</th>
            <th className="px-4 py-3">Pabrik</th>
            <th className="px-4 py-3">Jenis Limbah</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={7} className="px-4 py-8 text-center text-platinum">Memuat...</td></tr>
          ) : items.length === 0 ? (
            <tr><td colSpan={7} className="px-4 py-8 text-center text-platinum">
              Belum ada invoice. Klik "Unggah Invoice" untuk menambahkan.
            </td></tr>
          ) : (
            items.map((it) => (
              <tr key={it.id} className="border-t border-graphite/60 transition hover:bg-graphite/30">
                <td className="px-4 py-3 font-mono text-xs text-gold">{it.invoice_number}</td>
                <td className="px-4 py-3">{formatDateID(it.invoice_date)}</td>
                <td className="px-4 py-3">{it.factory.name}</td>
                <td className="px-4 py-3">{it.scrap_type?.name ?? "—"}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatRupiah(it.total_amount)}</td>
                <td className="px-4 py-3">
                  <span className={it.is_verified ? "badge-success" : "badge-warn"}>
                    {it.is_verified ? "Diverifikasi" : "Belum"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => onDelete(it.id)} className="btn-danger">Hapus</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
        {items.length > 0 && (
          <tfoot className="bg-graphite/40 font-semibold text-silver">
            <tr>
              <td colSpan={4} className="px-4 py-3 text-right text-platinum">Total</td>
              <td className="px-4 py-3 text-right text-gold">{formatRupiah(total)}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
