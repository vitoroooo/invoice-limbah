import { type FormEvent, useEffect, useState } from "react";

import { api, apiErrorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import type { ScrapType } from "../types";

export default function ScrapTypesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [items, setItems] = useState<ScrapType[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const { data } = await api.get<ScrapType[]>("/scrap-types");
    setItems(data);
  }
  useEffect(() => {
    void load();
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await api.post("/scrap-types", { name, description: description || null });
      setName("");
      setDescription("");
      await load();
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal menambah jenis limbah"));
    }
  }

  async function onDelete(id: number) {
    if (!confirm("Hapus jenis limbah ini?")) return;
    try {
      await api.delete(`/scrap-types/${id}`);
      await load();
    } catch (e) {
      alert(apiErrorMessage(e, "Gagal menghapus"));
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-semibold">Jenis Limbah</h1>

      {isAdmin && (
        <form
          onSubmit={onCreate}
          className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4"
        >
          <label>
            <span className="text-sm">Nama Jenis (Besi, Baja, Scrub, dll) *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label>
            <span className="text-sm">Deskripsi</span>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          {err && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</div>}
          <div>
            <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
              Tambah Jenis
            </button>
          </div>
        </form>
      )}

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
              <tr>
                <td colSpan={3} className="px-3 py-6 text-center text-slate-500">
                  Belum ada jenis limbah.
                </td>
              </tr>
            ) : (
              items.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{s.name}</td>
                  <td className="px-3 py-2">{s.description ?? "-"}</td>
                  {isAdmin && (
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => void onDelete(s.id)}
                        className="text-xs text-red-600 hover:underline"
                      >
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
    </div>
  );
}
