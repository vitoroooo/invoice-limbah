import { type FormEvent, useState } from "react";

import { api, apiErrorMessage } from "../../lib/api";

interface Props {
  onCreated: () => void;
}

export default function ScrapTypeForm({ onCreated }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await api.post("/scrap-types", { name, description: description || null });
      setName("");
      setDescription("");
      onCreated();
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal menambah jenis limbah"));
    }
  }

  return (
    <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <label>
        <span className="text-sm">Nama Jenis (Besi, Baja, Scrub, dll) *</span>
        <input required value={name} onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      <label>
        <span className="text-sm">Deskripsi</span>
        <input value={description} onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      {err && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</div>}
      <div>
        <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
          Tambah Jenis
        </button>
      </div>
    </form>
  );
}
