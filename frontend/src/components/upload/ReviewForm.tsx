import { type FormEvent } from "react";

import type { ScrapType } from "../../types";

export interface ReviewState {
  invoiceNumber: string;
  invoiceDate: string;
  totalAmount: string;
  scrapTypeId: number | "";
  notes: string;
}

interface Props {
  scrapTypes: ScrapType[];
  state: ReviewState;
  onChange: (next: ReviewState) => void;
  submitting: boolean;
  onSubmit: (e: FormEvent) => void;
}

export default function ReviewForm({ scrapTypes, state, onChange, submitting, onSubmit }: Props) {
  const set = <K extends keyof ReviewState>(k: K, v: ReviewState[K]) =>
    onChange({ ...state, [k]: v });

  return (
    <form onSubmit={onSubmit} className="card">
      <h2 className="mb-4 text-lg font-semibold text-silver">Tinjau & Simpan</h2>
      <label className="mb-3 block">
        <span className="label">Nomor Invoice</span>
        <input required value={state.invoiceNumber} onChange={(e) => set("invoiceNumber", e.target.value)} className="input" />
      </label>
      <label className="mb-3 block">
        <span className="label">Tanggal</span>
        <input required type="date" value={state.invoiceDate} onChange={(e) => set("invoiceDate", e.target.value)} className="input" />
      </label>
      <label className="mb-3 block">
        <span className="label">Jenis Limbah</span>
        <select value={state.scrapTypeId}
          onChange={(e) => set("scrapTypeId", e.target.value ? Number(e.target.value) : "")} className="input">
          <option value="">— (kosongkan) —</option>
          {scrapTypes.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <label className="mb-3 block">
        <span className="label">Total Harga (Rp)</span>
        <input required inputMode="decimal" value={state.totalAmount}
          onChange={(e) => set("totalAmount", e.target.value)} className="input" />
      </label>
      <label className="mb-5 block">
        <span className="label">Catatan</span>
        <textarea rows={3} value={state.notes} onChange={(e) => set("notes", e.target.value)} className="input" />
      </label>
      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? "Menyimpan..." : "Simpan ke Database"}
      </button>
    </form>
  );
}
