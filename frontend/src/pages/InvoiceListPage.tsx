import { Link, useParams } from "react-router-dom";

import InvoiceFilters from "../components/invoices/InvoiceFilters";
import InvoiceTable from "../components/invoices/InvoiceTable";
import { useFactories, useScrapTypes } from "../hooks/useMasterData";
import { useInvoiceList } from "../hooks/useInvoiceList";
import type { InvoiceKind } from "../types";

const KIND_LABEL: Record<InvoiceKind, string> = {
  sales: "Penjualan",
  purchase: "Pembelian",
};

export default function InvoiceListPage() {
  const params = useParams<{ kind: InvoiceKind }>();
  const kind = (params.kind ?? "sales") as InvoiceKind;
  const { items: factories } = useFactories();
  const { items: scrapTypes } = useScrapTypes();
  const list = useInvoiceList(kind);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="heading">{KIND_LABEL[kind]}</h1>
        <Link to={`/upload/${kind}`} className="btn-primary">+ Unggah</Link>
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
