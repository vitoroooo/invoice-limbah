# Invoice Limbah

Aplikasi pencatatan invoice untuk perusahaan limbah besi/baja/scrub. Mendukung
dua jenis invoice:

- **Penjualan limbah** — invoice yang Anda terima dari peleburan/pembeli ketika
  menjual limbah Anda kepada mereka.
- **Pembelian limbah** — invoice ketika Anda membeli limbah dari pabrik/supplier.

Invoice diunggah berupa foto/PDF, kemudian sistem memindainya menggunakan **OCR
(Tesseract, bahasa Indonesia + Inggris)** dan mengekstrak 4 field utama:

1. Nomor invoice
2. Tanggal
3. Jenis limbah (besi/baja/scrub/dll)
4. Total harga

Data hasil OCR ditampilkan ke pengguna untuk ditinjau dan diedit sebelum
disimpan ke database **PostgreSQL**.

## Stack

- **Backend**: FastAPI + SQLAlchemy + Alembic + Tesseract OCR
- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Database**: PostgreSQL 16
- **Auth**: JWT (multi-user, role admin/user — user pertama otomatis admin)

## Struktur Repo

```
invoice-limbah/
├── backend/                  # FastAPI app
│   ├── app/
│   │   ├── api/              # endpoint HTTP
│   │   ├── core/             # security, deps
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # pydantic schemas
│   │   └── services/         # ocr, parser, storage
│   ├── alembic/              # migrasi database
│   ├── tests/                # pytest
│   └── Dockerfile
├── frontend/                 # React UI (bahasa Indonesia)
│   ├── src/
│   │   ├── pages/            # Login, Dashboard, Upload, List, Master
│   │   └── components/       # Layout, RequireAuth
│   └── Dockerfile
└── docker-compose.yml
```

## Menjalankan dengan Docker (paling mudah)

```bash
docker compose up -d --build
```

Lalu buka:

- Frontend: <http://localhost>
- Backend API docs: <http://localhost:8000/docs>

User pertama yang mendaftar otomatis menjadi **admin**. Daftar di
`http://localhost/register`.

## Menjalankan secara lokal (development)

### Prasyarat

- Python 3.11+
- Node.js 20+
- PostgreSQL 16 (atau jalankan via Docker: `docker run -d -p 5432:5432 -e POSTGRES_USER=invoice -e POSTGRES_PASSWORD=invoice -e POSTGRES_DB=invoice_limbah postgres:16-alpine`)
- Tesseract OCR + bahasa Indonesia + Poppler:

  ```bash
  sudo apt-get install -y tesseract-ocr tesseract-ocr-ind tesseract-ocr-eng poppler-utils
  ```

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev   # http://localhost:5173 (proxy ke backend di :8000)
```

## Test

```bash
# Backend
cd backend && pytest

# Backend lint
ruff check app/ tests/

# Frontend lint + build
cd frontend && npm run lint && npm run build
```

## Cara pakai

1. Daftar / Masuk.
2. Di menu **Master Data**, tambahkan minimal:
   - Pabrik / peleburan (mis. "PT Peleburan Maju")
   - Jenis limbah (mis. "Besi", "Baja", "Scrub")
3. Klik **Unggah Invoice Penjualan** atau **Unggah Invoice Pembelian**.
4. Pilih pabrik, unggah foto/PDF invoice, tekan **Pindai dengan OCR**.
5. Tinjau hasil OCR di panel kanan — perbaiki field jika perlu.
6. Tekan **Simpan ke Database**.
7. Lihat semua invoice di **Daftar Invoice Penjualan / Pembelian** dengan filter
   per-pabrik, jenis, dan rentang tanggal.

## Template Parser per Pabrik

Format invoice biasanya berbeda antar pabrik. Saat menambah pabrik, Anda bisa
mengisi field **Template Key**. Selanjutnya parser khusus dapat didaftarkan di
`backend/app/services/parser.py` menggunakan dekorator `@register_template("nama_template")`.
Bila tidak ada template khusus, parser generik (regex bahasa Indonesia) akan
digunakan sebagai fallback.

## Roadmap potensial

- Export ke Excel / PDF
- Notifikasi/reminder jatuh tempo
- Integrasi penyimpanan S3
- Cloud OCR (Google Vision / AWS Textract) untuk akurasi lebih tinggi pada
  tulisan tangan / foto miring
- Approval workflow & audit log
