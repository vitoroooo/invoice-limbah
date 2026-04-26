import ScrapTypeForm from "../components/master/ScrapTypeForm";
import ScrapTypeTable from "../components/master/ScrapTypeTable";
import { useScrapTypes } from "../hooks/useMasterData";
import { api, apiErrorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function ScrapTypesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { items, reload } = useScrapTypes();

  async function onDelete(id: number) {
    if (!confirm("Hapus jenis limbah ini?")) return;
    try {
      await api.delete(`/scrap-types/${id}`);
      await reload();
    } catch (e) {
      alert(apiErrorMessage(e, "Gagal menghapus"));
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Master Data</div>
        <h1 className="heading mt-1">Jenis Limbah</h1>
      </div>
      {isAdmin && <ScrapTypeForm onCreated={() => void reload()} />}
      <ScrapTypeTable items={items} isAdmin={isAdmin} onDelete={(id) => void onDelete(id)} />
    </div>
  );
}
