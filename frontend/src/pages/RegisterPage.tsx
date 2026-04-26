import { type FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { apiErrorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      await register(email, fullName, password);
      navigate("/", { replace: true });
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal mendaftar"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-jet px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(216,170,34,0.12),_transparent_55%)]" />
      <form onSubmit={onSubmit} className="relative z-10 w-full max-w-sm card">
        <div className="mb-6 text-center">
          <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">Invoice Limbah</div>
          <h1 className="mt-2 text-2xl font-semibold text-silver">Daftar Akun</h1>
          <p className="muted mt-1">Akun pertama otomatis menjadi <span className="text-gold">admin</span>.</p>
        </div>
        <label className="mb-4 block">
          <span className="label">Nama Lengkap</span>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input" />
        </label>
        <label className="mb-4 block">
          <span className="label">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </label>
        <label className="mb-5 block">
          <span className="label">Kata Sandi (min 6 karakter)</span>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </label>
        {err && <div className="alert-error mb-4">{err}</div>}
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Memuat..." : "Daftar"}
        </button>
        <p className="muted mt-5 text-center text-xs">
          Sudah punya akun?{" "}
          <Link to="/login" className="font-semibold text-gold hover:underline">Masuk</Link>
        </p>
      </form>
    </div>
  );
}
