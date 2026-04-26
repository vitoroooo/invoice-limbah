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
            <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">Memuat...</td></tr>
          ) : items.length === 0 ? (
            <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">
              Belum ada invoice. Klik "Unggah Invoice" untuk menambahkan.
            </td></tr>
          ) : (
            items.map((it) => (
              <tr key={it.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-mono text-xs">{it.invoice_number}</td>
                <td className="px-3 py-2">{formatDateID(it.invoice_date)}</td>
                <td className="px-3 py-2">{it.factory.name}</td>
                <td className="px-3 py-2">{it.scrap_type?.name ?? "-"}</td>
                <td className="px-3 py-2 text-right">{formatRupiah(it.total_amount)}</td>
                <td className="px-3 py-2">
                  <span className={`rounded px-2 py-0.5 text-xs ${
                    it.is_verified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {it.is_verified ? "Diverifikasi" : "Belum"}
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  <button onClick={() => onDelete(it.id)} className="text-xs text-red-600 hover:underline">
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
              <td colSpan={4} className="px-3 py-2 text-right">Total</td>
              <td className="px-3 py-2 text-right">{formatRupiah(total)}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
