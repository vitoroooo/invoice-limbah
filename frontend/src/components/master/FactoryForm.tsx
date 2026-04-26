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
    <form onSubmit={onSubmit} className="card mb-6 grid gap-3 md:grid-cols-2">
      <label>
        <span className="label">Nama Pabrik *</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} className="input" />
      </label>
      <label>
        <span className="label">Telepon</span>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
      </label>
      <label className="md:col-span-2">
        <span className="label">Alamat</span>
        <input value={address} onChange={(e) => setAddress(e.target.value)} className="input" />
      </label>
      <label className="md:col-span-2">
        <span className="label">Template Key (opsional)</span>
        <input value={templateKey} onChange={(e) => setTemplateKey(e.target.value)}
          placeholder="mis. peleburan_maju_v1" className="input" />
        <span className="mt-1.5 block text-xs text-platinum">
          Untuk parser OCR khusus per pabrik. Kosongkan untuk parser umum.
        </span>
      </label>
      {err && <div className="alert-error md:col-span-2">{err}</div>}
      <div className="md:col-span-2">
        <button className="btn-primary">Tambah Pabrik</button>
      </div>
    </form>
  );
}
