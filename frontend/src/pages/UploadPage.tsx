import { useNavigate, useParams } from "react-router-dom";

import OCRPanel from "../components/upload/OCRPanel";
import ReviewForm from "../components/upload/ReviewForm";
import ScanForm from "../components/upload/ScanForm";
import { useFactories, useScrapTypes } from "../hooks/useMasterData";
import { useOCRWorkflow } from "../hooks/useOCRWorkflow";
import type { InvoiceKind } from "../types";

const KIND_LABEL: Record<InvoiceKind, string> = {
  sales: "Penjualan",
  purchase: "Pembelian",
};

export default function UploadPage() {
  const params = useParams<{ kind: InvoiceKind }>();
  const kind = (params.kind ?? "sales") as InvoiceKind;
  const navigate = useNavigate();
  const { items: factories } = useFactories();
  const { items: scrapTypes } = useScrapTypes();
  const w = useOCRWorkflow(kind, scrapTypes, () => navigate(`/invoices/${kind}`));

  return (
    <div className="max-w-5xl">
      <h1 className="heading mb-2">Unggah {KIND_LABEL[kind]}</h1>
      <p className="muted mb-5">
        Unggah foto/PDF invoice. Sistem memindai via OCR lalu Anda tinjau sebelum disimpan.
      </p>
      {w.err && <div className="alert-error mb-4">{w.err}</div>}
      <ScanForm
        factories={factories}
        factoryId={w.factoryId}
        onFactoryIdChange={w.setFactoryId}
        onFileChange={w.setFile}
        scanning={w.scanning}
        onSubmit={w.scan}
      />
      {w.ocr && (
        <div className="grid gap-4 lg:grid-cols-2">
          <OCRPanel ocr={w.ocr} scrapTypes={scrapTypes} />
          <ReviewForm
            scrapTypes={scrapTypes}
            state={w.review}
            onChange={w.setReview}
            submitting={w.submitting}
            onSubmit={w.save}
          />
        </div>
      )}
    </div>
  );
}
