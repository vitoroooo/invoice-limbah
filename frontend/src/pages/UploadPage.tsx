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
      <h1 className="mb-1 text-2xl font-semibold">Unggah Invoice — {KIND_LABEL[kind]}</h1>
      <p className="mb-6 text-sm text-slate-500">
        Unggah foto/PDF invoice. Sistem akan memindai menggunakan OCR (Tesseract) lalu menampilkan
        hasilnya untuk Anda tinjau sebelum disimpan ke database.
      </p>
      {w.err && <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{w.err}</div>}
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
