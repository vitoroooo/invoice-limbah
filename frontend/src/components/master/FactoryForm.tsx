import { type FormEvent, useState } from "react";

import { api, apiErrorMessage } from "../../lib/api";

interface Props {
  onCreated: () => void;
}

export default function FactoryForm({ onCreated }: Props) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [templateKey, setTemplateKey] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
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
      onCreated();
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal membuat pabrik"));
    }
  }

  return (
    <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2">
      <label>
        <span className="text-sm">Nama Pabrik *</span>
        <input required value={name} onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      <label>
        <span className="text-sm">Telepon</span>
        <input value={phone} onChange={(e) => setPhone(e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      <label className="md:col-span-2">
        <span className="text-sm">Alamat</span>
        <input value={address} onChange={(e) => setAddress(e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      <label className="md:col-span-2">
        <span className="text-sm">Template Key (opsional)</span>
        <input value={templateKey} onChange={(e) => setTemplateKey(e.target.value)}
          placeholder="mis. peleburan_maju_v1"
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
        <span className="mt-1 block text-xs text-slate-500">
          Untuk memilih parser OCR khusus per pabrik. Kosongkan jika menggunakan parser umum.
        </span>
      </label>
      {err && <div className="md:col-span-2 rounded bg-red-50 p-2 text-sm text-red-700">{err}</div>}
      <div className="md:col-span-2">
        <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
          Tambah Pabrik
        </button>
      </div>
    </form>
  );
}
