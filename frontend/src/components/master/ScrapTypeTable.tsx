import type { ScrapType } from "../../types";

interface Props {
  items: ScrapType[];
  isAdmin: boolean;
  onDelete: (id: number) => void;
}

export default function ScrapTypeTable({ items, isAdmin, onDelete }: Props) {
  return (
    <div className="overflow-auto rounded-xl border border-graphite bg-shield shadow-elev">
      <table className="min-w-full text-sm text-silver">
        <thead className="bg-graphite/40 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-platinum">
          <tr>
            <th className="px-4 py-3">Nama</th>
            <th className="px-4 py-3">Deskripsi</th>
            {isAdmin && <th className="px-4 py-3"></th>}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr><td colSpan={3} className="px-4 py-8 text-center text-platinum">Belum ada jenis limbah.</td></tr>
          ) : (
            items.map((s) => (
              <tr key={s.id} className="border-t border-graphite/60 transition hover:bg-graphite/30">
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 text-platinum">{s.description ?? "—"}</td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => onDelete(s.id)} className="btn-danger">Hapus</button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
