import FactoryForm from "../components/master/FactoryForm";
import FactoryTable from "../components/master/FactoryTable";
import { useFactories } from "../hooks/useMasterData";
import { api, apiErrorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function FactoriesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { items, reload } = useFactories();

  async function onDelete(id: number) {
    if (!confirm("Hapus pabrik ini?")) return;
    try {
      await api.delete(`/factories/${id}`);
      await reload();
    } catch (e) {
      alert(apiErrorMessage(e, "Gagal menghapus"));
    }
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Master Data</div>
        <h1 className="heading mt-1">Pabrik / Peleburan</h1>
      </div>
      {isAdmin && <FactoryForm onCreated={() => void reload()} />}
      <FactoryTable items={items} isAdmin={isAdmin} onDelete={(id) => void onDelete(id)} />
    </div>
  );
}
