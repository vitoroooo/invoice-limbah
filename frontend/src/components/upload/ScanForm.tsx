import { type FormEvent } from "react";

import type { Factory } from "../../types";

interface Props {
  factories: Factory[];
  factoryId: number | "";
  onFactoryIdChange: (id: number | "") => void;
  onFileChange: (file: File | null) => void;
  scanning: boolean;
  onSubmit: (e: FormEvent) => void;
}

export default function ScanForm({
  factories,
  factoryId,
  onFactoryIdChange,
  onFileChange,
  scanning,
  onSubmit,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="mb-6 rounded-lg border border-slate-200 bg-white p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm">Pabrik / Peleburan</span>
          <select
            required
            value={factoryId}
            onChange={(e) => onFactoryIdChange(e.target.value ? Number(e.target.value) : "")}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          >
            <option value="">— Pilih pabrik —</option>
            {factories.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
                {f.template_key ? ` (template: ${f.template_key})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm">File Invoice (PNG, JPG, PDF, dll)</span>
          <input
            required
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf,.bmp,.tiff,.tif"
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={scanning}
        className="mt-4 rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {scanning ? "Memindai..." : "Pindai dengan OCR"}
      </button>
    </form>
  );
}
