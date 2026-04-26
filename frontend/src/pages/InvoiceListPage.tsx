import { Link, useParams } from "react-router-dom";

import InvoiceFilters from "../components/invoices/InvoiceFilters";
import InvoiceTable from "../components/invoices/InvoiceTable";
import { useFactories, useScrapTypes } from "../hooks/useMasterData";
import { useInvoiceList } from "../hooks/useInvoiceList";
import type { InvoiceKind } from "../types";

const KIND_LABEL: Record<InvoiceKind, string> = {
  sales: "Penjualan Limbah",
  purchase: "Pembelian Limbah",
};

export default function InvoiceListPage() {
  const params = useParams<{ kind: InvoiceKind }>();
  const kind = (params.kind ?? "sales") as InvoiceKind;
  const { items: factories } = useFactories();
  const { items: scrapTypes } = useScrapTypes();
  const list = useInvoiceList(kind);

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Daftar Invoice</div>
          <h1 className="heading mt-1">{KIND_LABEL[kind]}</h1>
        </div>
        <Link to={`/upload/${kind}`} className="btn-primary">+ Unggah Invoice</Link>
      </div>
      <InvoiceFilters
        factories={factories}
        scrapTypes={scrapTypes}
        state={list.filter}
        onChange={list.setFilter}
        onSearch={() => void list.reload()}
      />
      {list.err && <div className="alert-error mb-3">{list.err}</div>}
      <InvoiceTable items={list.items} loading={list.loading} onDelete={(id) => void list.remove(id)} />
    </div>
  );
}
