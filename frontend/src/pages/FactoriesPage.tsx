import { type FormEvent, useEffect, useState } from "react";

import { api, apiErrorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import type { Factory } from "../types";

export default function FactoriesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [items, setItems] = useState<Factory[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [templateKey, setTemplateKey] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const { data } = await api.get<Factory[]>("/factories");
    setItems(data);
  }
  useEffect(() => {
    void load();
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await api.post("/factories", {
        name,
        address: address || null,
        phone: phone || null,
        template_key: templateKey || null,
      });
      setName("");
      setAddress("");
      setPhone("");
      setTemplateKey("");
      await load();
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal membuat pabrik"));
    }
  }

  async function onDelete(id: number) {
    if (!confirm("Hapus pabrik ini?")) return;
    try {
      await api.delete(`/factories/${id}`);
      await load();
    } catch (e) {
      alert(apiErrorMessage(e, "Gagal menghapus"));
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="mb-4 text-2xl font-semibold">Pabrik / Peleburan</h1>

      {isAdmin && (
        <form
          onSubmit={onCreate}
          className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2"
        >
          <label>
            <span className="text-sm">Nama Pabrik *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label>
            <span className="text-sm">Telepon</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm">Alamat</span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm">Template Key (opsional)</span>
            <input
              value={templateKey}
              onChange={(e) => setTemplateKey(e.target.value)}
              placeholder="mis. peleburan_maju_v1"
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Untuk memilih parser OCR khusus per pabrik. Kosongkan jika menggunakan parser umum.
            </span>
          </label>
          {err && (
            <div className="md:col-span-2 rounded bg-red-50 p-2 text-sm text-red-700">{err}</div>
          )}
          <div className="md:col-span-2">
            <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
              Tambah Pabrik
            </button>
          </div>
        </form>
      )}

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
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                  Belum ada pabrik.
                </td>
              </tr>
            ) : (
              items.map((f) => (
                <tr key={f.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{f.name}</td>
                  <td className="px-3 py-2">{f.address ?? "-"}</td>
                  <td className="px-3 py-2">{f.phone ?? "-"}</td>
                  <td className="px-3 py-2 font-mono text-xs">{f.template_key ?? "-"}</td>
                  {isAdmin && (
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => void onDelete(f.id)}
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
