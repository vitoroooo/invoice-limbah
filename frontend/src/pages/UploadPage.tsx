import { useNavigate, useParams } from "react-router-dom";

import OCRPanel from "../components/upload/OCRPanel";
import ReviewForm from "../components/upload/ReviewForm";
import ScanForm from "../components/upload/ScanForm";
import { useFactories, useScrapTypes } from "../hooks/useMasterData";
import { useOCRWorkflow } from "../hooks/useOCRWorkflow";
import type { InvoiceKind } from "../types";

const KIND_LABEL: Record<InvoiceKind, string> = {
  sales: "Penjualan Limbah",
  purchase: "Pembelian Limbah",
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
      <div className="mb-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Unggah Invoice</div>
        <h1 className="heading mt-1">{KIND_LABEL[kind]}</h1>
        <p className="muted mt-1">
          Unggah foto/PDF invoice. Sistem memindai dengan OCR (Tesseract) lalu menampilkan
          hasilnya untuk Anda tinjau sebelum disimpan.
        </p>
      </div>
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
        <div className="grid gap-6 md:grid-cols-2">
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
