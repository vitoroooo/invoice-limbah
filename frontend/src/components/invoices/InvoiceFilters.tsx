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
    <div className="card mb-4 grid gap-3 md:grid-cols-5">
      <label className="block">
        <span className="label">Pabrik</span>
        <select value={state.factoryId}
          onChange={(e) => set("factoryId", e.target.value ? Number(e.target.value) : "")} className="input">
          <option value="">Semua</option>
          {factories.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Jenis Limbah</span>
        <select value={state.scrapTypeId}
          onChange={(e) => set("scrapTypeId", e.target.value ? Number(e.target.value) : "")} className="input">
          <option value="">Semua</option>
          {scrapTypes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Tanggal mulai</span>
        <input type="date" value={state.startDate}
          onChange={(e) => set("startDate", e.target.value)} className="input" />
      </label>
      <label className="block">
        <span className="label">Tanggal akhir</span>
        <input type="date" value={state.endDate}
          onChange={(e) => set("endDate", e.target.value)} className="input" />
      </label>
      <label className="block">
        <span className="label">Cari nomor invoice</span>
        <div className="mt-1.5 flex gap-2">
          <input value={state.q} onChange={(e) => set("q", e.target.value)} className="input mt-0" />
          <button type="button" onClick={onSearch} className="btn-primary !px-4">Cari</button>
        </div>
      </label>
    </div>
  );
}
