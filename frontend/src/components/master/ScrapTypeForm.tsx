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
    <form onSubmit={onSubmit} className="card mb-6 grid gap-3">
      <label>
        <span className="label">Nama Jenis (Besi, Baja, Scrub, dll) *</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} className="input" />
      </label>
      <label>
        <span className="label">Deskripsi</span>
        <input value={description} onChange={(e) => setDescription(e.target.value)} className="input" />
      </label>
      {err && <div className="alert-error">{err}</div>}
      <div>
        <button className="btn-primary">Tambah Jenis</button>
      </div>
    </form>
  );
}
