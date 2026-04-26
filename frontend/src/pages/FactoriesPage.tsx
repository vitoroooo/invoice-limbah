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
      <h1 className="mb-4 text-2xl font-semibold">Pabrik / Peleburan</h1>
      {isAdmin && <FactoryForm onCreated={() => void reload()} />}
      <FactoryTable items={items} isAdmin={isAdmin} onDelete={(id) => void onDelete(id)} />
    </div>
  );
}
