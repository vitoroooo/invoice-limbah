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
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-lg font-semibold">Hasil OCR</h2>
      <div className="mb-3 text-xs text-slate-500">
        Confidence: <b>{ocr.confidence ?? "-"}</b>%
        {!matched && ocr.parsed.scrap_type && (
          <span className="ml-3 text-amber-600">
            Jenis terdeteksi "{ocr.parsed.scrap_type}" — belum terdaftar, pilih manual.
          </span>
        )}
      </div>
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-3 text-xs">
        {ocr.raw_text}
      </pre>
    </section>
  );
}
