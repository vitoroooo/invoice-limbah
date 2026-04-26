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
    <form onSubmit={onSubmit} className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-lg font-semibold">Tinjau & Simpan</h2>
      <label className="mb-3 block">
        <span className="text-sm">Nomor Invoice</span>
        <input
          required
          value={state.invoiceNumber}
          onChange={(e) => set("invoiceNumber", e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="mb-3 block">
        <span className="text-sm">Tanggal</span>
        <input
          required
          type="date"
          value={state.invoiceDate}
          onChange={(e) => set("invoiceDate", e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="mb-3 block">
        <span className="text-sm">Jenis Limbah</span>
        <select
          value={state.scrapTypeId}
          onChange={(e) => set("scrapTypeId", e.target.value ? Number(e.target.value) : "")}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        >
          <option value="">— (kosongkan) —</option>
          {scrapTypes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="mb-3 block">
        <span className="text-sm">Total Harga (Rp)</span>
        <input
          required
          inputMode="decimal"
          value={state.totalAmount}
          onChange={(e) => set("totalAmount", e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="mb-4 block">
        <span className="text-sm">Catatan</span>
        <textarea
          rows={3}
          value={state.notes}
          onChange={(e) => set("notes", e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded bg-emerald-600 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {submitting ? "Menyimpan..." : "Simpan ke Database"}
      </button>
    </form>
  );
}
