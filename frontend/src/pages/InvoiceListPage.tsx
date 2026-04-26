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
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Daftar Invoice — {KIND_LABEL[kind]}</h1>
        <Link
          to={`/upload/${kind}`}
          className="rounded bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
        >
          + Unggah Invoice
        </Link>
      </div>
      <InvoiceFilters
        factories={factories}
        scrapTypes={scrapTypes}
        state={list.filter}
        onChange={list.setFilter}
        onSearch={() => void list.reload()}
      />
      {list.err && <div className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{list.err}</div>}
      <InvoiceTable items={list.items} loading={list.loading} onDelete={(id) => void list.remove(id)} />
    </div>
  );
}
