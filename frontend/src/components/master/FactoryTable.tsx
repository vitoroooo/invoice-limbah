import type { Factory } from "../../types";

interface Props {
  items: Factory[];
  isAdmin: boolean;
  onDelete: (id: number) => void;
}

export default function FactoryTable({ items, isAdmin, onDelete }: Props) {
  return (
    <div className="overflow-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-left text-xs uppercase text-slate-600">
          <tr>
            <th className="px-3 py-2">Nama</th>
            <th className="px-3 py-2">Alamat</th>
            <th className="px-3 py-2">Telepon</th>
            <th className="px-3 py-2">Template</th>
            {isAdmin && <th className="px-3 py-2"></th>}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr><td colSpan={5} className="px-3 py-6 text-center text-slate-500">Belum ada pabrik.</td></tr>
          ) : (
            items.map((f) => (
              <tr key={f.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-medium">{f.name}</td>
                <td className="px-3 py-2">{f.address ?? "-"}</td>
                <td className="px-3 py-2">{f.phone ?? "-"}</td>
                <td className="px-3 py-2 font-mono text-xs">{f.template_key ?? "-"}</td>
                {isAdmin && (
                  <td className="px-3 py-2 text-right">
                    <button onClick={() => onDelete(f.id)} className="text-xs text-red-600 hover:underline">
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
