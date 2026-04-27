import type { OCRResult, ScrapType } from "../../types";

interface Props {
  ocr: OCRResult;
  scrapTypes: ScrapType[];
}

export default function OCRPanel({ ocr, scrapTypes }: Props) {
  const matched = ocr.parsed.scrap_type
    ? scrapTypes.find((s) => s.name.toLowerCase() === ocr.parsed.scrap_type!.toLowerCase())
    : undefined;

  return (
    <section className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-silver">Hasil OCR</h2>
        <span className="badge-warn">Confidence: {ocr.confidence ?? "—"}%</span>
      </div>
      {!matched && ocr.parsed.scrap_type && (
        <div className="mb-3 text-xs text-gold">
          Jenis terdeteksi "{ocr.parsed.scrap_type}" — belum terdaftar, pilih manual.
        </div>
      )}
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-graphite bg-jet/60 p-3 font-mono text-xs text-platinum">
        {ocr.raw_text}
      </pre>
    </section>
  );
}
