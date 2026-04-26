import { type FormEvent, useState } from "react";

import type { ReviewState } from "../components/upload/ReviewForm";
import { api, apiErrorMessage } from "../lib/api";
import type { InvoiceCreatePayload, InvoiceKind, OCRResult, ScrapType } from "../types";

const EMPTY_REVIEW: ReviewState = {
  invoiceNumber: "",
  invoiceDate: "",
  totalAmount: "",
  scrapTypeId: "",
  notes: "",
};

export function useOCRWorkflow(kind: InvoiceKind, scrapTypes: ScrapType[], onSaved: () => void) {
  const [factoryId, setFactoryId] = useState<number | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [ocr, setOcr] = useState<OCRResult | null>(null);
  const [review, setReview] = useState<ReviewState>(EMPTY_REVIEW);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function scan(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setOcr(null);
    if (!file || !factoryId) {
      setErr("Pilih pabrik dan file invoice terlebih dahulu");
      return;
    }
    const form = new FormData();
    form.append("file", file);
    form.append("factory_id", String(factoryId));
    setScanning(true);
    try {
      const { data } = await api.post<OCRResult>("/ocr/scan", form);
      setOcr(data);
      const matched = scrapTypes.find(
        (s) => s.name.toLowerCase() === (data.parsed.scrap_type ?? "").toLowerCase(),
      );
      setReview({
        invoiceNumber: data.parsed.invoice_number ?? "",
        invoiceDate: data.parsed.invoice_date ?? "",
        totalAmount: data.parsed.total_amount ?? "",
        scrapTypeId: matched?.id ?? "",
        notes: "",
      });
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal melakukan OCR"));
    } finally {
      setScanning(false);
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!ocr) return;
    setErr(null);
    setSubmitting(true);
    try {
      const payload: InvoiceCreatePayload = {
        invoice_number: review.invoiceNumber.trim(),
        invoice_date: review.invoiceDate,
        total_amount: review.totalAmount.replace(/[^\d.-]/g, "") || "0",
        factory_id: Number(factoryId),
        scrap_type_id: review.scrapTypeId === "" ? null : Number(review.scrapTypeId),
        notes: review.notes || null,
        file_path: ocr.file_path,
        ocr_raw_text: ocr.raw_text,
        ocr_confidence: ocr.confidence ?? null,
        is_verified: true,
      };
      await api.post(`/invoices/${kind}`, payload);
      onSaved();
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal menyimpan invoice"));
    } finally {
      setSubmitting(false);
    }
  }

  return {
    factoryId, setFactoryId, setFile, ocr, review, setReview,
    scanning, submitting, err, scan, save,
  };
}
