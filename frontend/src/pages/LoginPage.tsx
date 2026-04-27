import { type FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { apiErrorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const from = (loc.state as { from?: Location } | null)?.from?.pathname ?? "/";
    return <Navigate to={from} replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (e) {
      setErr(apiErrorMessage(e, "Gagal masuk"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-jet px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(185,1,1,0.18),_transparent_55%)]" />
      <form onSubmit={onSubmit} className="relative z-10 w-full max-w-sm card" aria-label="Form masuk">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/logo.png" alt="Logo Manggala Agung Perkasa" className="h-16 w-16" />
          <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-gold">Manggala Agung Perkasa</div>
          <h1 className="mt-2 text-2xl font-semibold text-silver">Masuk</h1>
        </div>
        <label className="mb-4 block">
          <span className="label">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </label>
        <label className="mb-5 block">
          <span className="label">Kata Sandi</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </label>
        {err && <div className="alert-error mb-4">{err}</div>}
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Memuat..." : "Masuk"}
        </button>
        <p className="muted mt-5 text-center text-xs">
          Belum punya akun?{" "}
          <Link to="/register" className="font-semibold text-gold hover:underline">Daftar</Link>
        </p>
      </form>
    </div>
  );
}
