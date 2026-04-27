import type { Factory } from "../../types";

interface Props {
  items: Factory[];
  isAdmin: boolean;
  onDelete: (id: number) => void;
}

export default function FactoryTable({ items, isAdmin, onDelete }: Props) {
  return (
    <div className="overflow-auto rounded-xl border border-graphite bg-shield shadow-elev">
      <table className="min-w-full text-sm text-silver">
        <thead className="bg-graphite/40 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-platinum">
          <tr>
            <th className="px-4 py-3">Nama</th>
            <th className="px-4 py-3">Alamat</th>
            <th className="px-4 py-3">Telepon</th>
            <th className="px-4 py-3">Template</th>
            {isAdmin && <th className="px-4 py-3"></th>}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr><td colSpan={5} className="px-4 py-8 text-center text-platinum">Belum ada pabrik.</td></tr>
          ) : (
            items.map((f) => (
              <tr key={f.id} className="border-t border-graphite/60 transition hover:bg-graphite/30">
                <td className="px-4 py-3 font-medium">{f.name}</td>
                <td className="px-4 py-3 text-platinum">{f.address ?? "—"}</td>
                <td className="px-4 py-3 text-platinum">{f.phone ?? "—"}</td>
                <td className="px-4 py-3 font-mono text-xs text-gold">{f.template_key ?? "—"}</td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => onDelete(f.id)} className="btn-danger">Hapus</button>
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
