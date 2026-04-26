import type { Factory, ScrapType } from "../../types";

export interface FilterState {
  factoryId: number | "";
  scrapTypeId: number | "";
  startDate: string;
  endDate: string;
  q: string;
}

interface Props {
  factories: Factory[];
  scrapTypes: ScrapType[];
  state: FilterState;
  onChange: (next: FilterState) => void;
  onSearch: () => void;
}

export default function InvoiceFilters({ factories, scrapTypes, state, onChange, onSearch }: Props) {
  const set = <K extends keyof FilterState>(k: K, v: FilterState[K]) =>
    onChange({ ...state, [k]: v });

  return (
    <div className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-5">
      <label className="block">
        <span className="text-xs">Pabrik</span>
        <select
          value={state.factoryId}
          onChange={(e) => set("factoryId", e.target.value ? Number(e.target.value) : "")}
          className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
        >
          <option value="">Semua</option>
          {factories.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-xs">Jenis Limbah</span>
        <select
          value={state.scrapTypeId}
          onChange={(e) => set("scrapTypeId", e.target.value ? Number(e.target.value) : "")}
          className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
        >
          <option value="">Semua</option>
          {scrapTypes.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-xs">Tanggal mulai</span>
        <input
          type="date"
          value={state.startDate}
          onChange={(e) => set("startDate", e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
        />
      </label>
      <label className="block">
        <span className="text-xs">Tanggal akhir</span>
        <input
          type="date"
          value={state.endDate}
          onChange={(e) => set("endDate", e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
        />
      </label>
      <label className="block">
        <span className="text-xs">Cari nomor invoice</span>
        <div className="mt-1 flex gap-1">
          <input
            value={state.q}
            onChange={(e) => set("q", e.target.value)}
            className="w-full rounded border border-slate-300 px-2 py-1.5"
          />
          <button
            type="button"
            onClick={onSearch}
            className="rounded bg-slate-800 px-3 text-white hover:bg-slate-900"
          >
            Cari
          </button>
        </div>
      </label>
    </div>
  );
}
