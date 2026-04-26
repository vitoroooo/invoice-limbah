export type UserRole = "admin" | "user";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Factory {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
  template_key: string | null;
  notes: string | null;
  created_at: string;
}

export interface ScrapType {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export type InvoiceKind = "sales" | "purchase";

export interface Invoice {
  id: number;
  invoice_number: string;
  invoice_date: string;
  total_amount: string;
  notes: string | null;
  file_path: string | null;
  ocr_confidence: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  factory: Factory;
  scrap_type: ScrapType | null;
}

export interface OCRResult {
  raw_text: string;
  confidence: number | null;
  file_path: string;
  parsed: {
    invoice_number: string | null;
    invoice_date: string | null;
    total_amount: string | null;
    scrap_type: string | null;
  };
}

export interface InvoiceCreatePayload {
  invoice_number: string;
  invoice_date: string;
  total_amount: number | string;
  factory_id: number;
  scrap_type_id?: number | null;
  notes?: string | null;
  file_path?: string | null;
  ocr_raw_text?: string | null;
  ocr_confidence?: number | string | null;
  is_verified?: boolean;
}
