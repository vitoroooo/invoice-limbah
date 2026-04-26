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
    <form onSubmit={onSubmit} className="card mb-6">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="label">Pabrik / Peleburan</span>
          <select
            required
            value={factoryId}
            onChange={(e) => onFactoryIdChange(e.target.value ? Number(e.target.value) : "")}
            className="input"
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
          <span className="label">File Invoice (PNG, JPG, PDF, dll)</span>
          <input
            required
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf,.bmp,.tiff,.tif"
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            className="input"
          />
        </label>
      </div>
      <button type="submit" disabled={scanning} className="btn-primary mt-5">
        {scanning ? "Memindai..." : "Pindai dengan OCR"}
      </button>
    </form>
  );
}
