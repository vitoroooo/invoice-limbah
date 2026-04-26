import type { ScrapType } from "../../types";

interface Props {
  items: ScrapType[];
  isAdmin: boolean;
  onDelete: (id: number) => void;
}

export default function ScrapTypeTable({ items, isAdmin, onDelete }: Props) {
  return (
    <div className="overflow-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-left text-xs uppercase text-slate-600">
          <tr>
            <th className="px-3 py-2">Nama</th>
            <th className="px-3 py-2">Deskripsi</th>
            {isAdmin && <th className="px-3 py-2"></th>}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr><td colSpan={3} className="px-3 py-6 text-center text-slate-500">Belum ada jenis limbah.</td></tr>
          ) : (
            items.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-medium">{s.name}</td>
                <td className="px-3 py-2">{s.description ?? "-"}</td>
                {isAdmin && (
                  <td className="px-3 py-2 text-right">
                    <button onClick={() => onDelete(s.id)} className="text-xs text-red-600 hover:underline">
                      Hapus
                    </button>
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
