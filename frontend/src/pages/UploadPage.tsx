import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { api, apiErrorMessage } from "../lib/api";
import type {
  Factory,
  InvoiceCreatePayload,
  InvoiceKind,
  OCRResult,
  ScrapType,
} from "../types";

const KIND_LABEL: Record<InvoiceKind, string> = {
  sales: "Penjualan Limbah",
  purchase: "Pembelian Limbah",
};

export default function UploadPage() {
  const params = useParams<{ kind: InvoiceKind }>();
  const kind = (params.kind ?? "sales") as InvoiceKind;
  const navigate = useNavigate();

  const [factories, setFactories] = useState<Factory[]>([]);
  const [scrapTypes, setScrapTypes] = useState<ScrapType[]>([]);
  const [factoryId, setFactoryId] = useState<number | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ocr, setOcr] = useState<OCRResult | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // form fields untuk review
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [scrapTypeId, setScrapTypeId] = useState<number | "">("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    api.get<Factory[]>("/factories").then((r) => setFactories(r.data));
    api.get<ScrapType[]>("/scrap-types").then((r) => setScrapTypes(r.data));
  }, []);

  const matchedScrapType = useMemo(() => {
    const name = ocr?.parsed.scrap_type;
    if (!name) return undefined;
    return scrapTypes.find((s) => s.name.toLowerCase() === name.toLowerCase());
  }, [ocr, scrapTypes]);

  async function onScan(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setOcr(null);
    if (!file) {
      setErr("Pilih file invoice (foto/PDF) terlebih dahulu");
      return;
    }
    if (!factoryId) {
      setErr("Pilih pabrik terlebih dahulu (untuk menentukan template parser)");
      return;
    }
    const form = new FormData();
    form.append("file", file);
    form.append("factory_id", String(factoryId));
    setScanning(true);
    try {
      const { data } = await api.post<OCRResult>("/ocr/scan", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setOcr(data);
      setInvoiceNumber(data.parsed.invoice_number ?? "");
      setInvoiceDate(data.parsed.invoice_date ?? "");
      setTotalAmount(data.parsed.total_amount ?? "");
      const matched = scrapTypes.find(
        (s) => s.name.toLowerCase() === (data.parsed.scrap_type ?? "").toLowerCase(),
      );
      setScrapTypeId(matched?.id ?? "");
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal melakukan OCR"));
    } finally {
      setScanning(false);
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!ocr) return;
    setErr(null);
    setSubmitting(true);
    try {
      const payload: InvoiceCreatePayload = {
        invoice_number: invoiceNumber.trim(),
        invoice_date: invoiceDate,
        total_amount: totalAmount.replace(/[^\d.-]/g, "") || "0",
        factory_id: Number(factoryId),
        scrap_type_id: scrapTypeId === "" ? null : Number(scrapTypeId),
        notes: notes || null,
        file_path: ocr.file_path,
        ocr_raw_text: ocr.raw_text,
        ocr_confidence: ocr.confidence ?? null,
        is_verified: true,
      };
      await api.post(`/invoices/${kind}`, payload);
      navigate(`/invoices/${kind}`);
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal menyimpan invoice"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-5xl">
      <h1 className="mb-1 text-2xl font-semibold">Unggah Invoice — {KIND_LABEL[kind]}</h1>
      <p className="mb-6 text-sm text-slate-500">
        Unggah foto/PDF invoice. Sistem akan memindai menggunakan OCR (Tesseract) lalu menampilkan
        hasilnya untuk Anda tinjau sebelum disimpan ke database.
      </p>

      {err && <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      <form onSubmit={onScan} className="mb-6 rounded-lg border border-slate-200 bg-white p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="text-sm">Pabrik / Peleburan</span>
            <select
              required
              value={factoryId}
              onChange={(e) => setFactoryId(e.target.value ? Number(e.target.value) : "")}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            >
              <option value="">— Pilih pabrik —</option>
              {factories.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                  {f.template_key ? ` (template: ${f.template_key})` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm">File Invoice (PNG, JPG, PDF, dll)</span>
            <input
              required
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf,.bmp,.tiff,.tif"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={scanning}
          className="mt-4 rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {scanning ? "Memindai..." : "Pindai dengan OCR"}
        </button>
      </form>

      {ocr && (
        <form onSubmit={onSave} className="grid gap-6 md:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold">Hasil OCR</h2>
            <div className="mb-3 text-xs text-slate-500">
              Confidence: <b>{ocr.confidence ?? "-"}</b>%
              {matchedScrapType ? null : ocr.parsed.scrap_type ? (
                <span className="ml-3 text-amber-600">
                  Jenis terdeteksi "{ocr.parsed.scrap_type}" — belum terdaftar, pilih manual.
                </span>
              ) : null}
            </div>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-3 text-xs">
              {ocr.raw_text}
            </pre>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold">Tinjau & Simpan</h2>

            <label className="mb-3 block">
              <span className="text-sm">Nomor Invoice</span>
              <input
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="mb-3 block">
              <span className="text-sm">Tanggal</span>
              <input
                required
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="mb-3 block">
              <span className="text-sm">Jenis Limbah</span>
              <select
                value={scrapTypeId}
                onChange={(e) => setScrapTypeId(e.target.value ? Number(e.target.value) : "")}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              >
                <option value="">— (kosongkan) —</option>
                {scrapTypes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="mb-3 block">
              <span className="text-sm">Total Harga (Rp)</span>
              <input
                required
                inputMode="decimal"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="mb-4 block">
              <span className="text-sm">Catatan</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded bg-emerald-600 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? "Menyimpan..." : "Simpan ke Database"}
            </button>
          </section>
        </form>
      )}
    </div>
  );
}
