import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../lib/auth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-3 py-2 text-sm transition ${
    isActive
      ? "bg-emerald-600 text-white"
      : "text-slate-700 hover:bg-slate-200"
  }`;

const sectionTitle = "px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-slate-200 bg-white">
        <div className="px-4 py-5 text-xl font-bold text-emerald-700">Invoice Limbah</div>
        <nav className="px-2 pb-4">
          <NavLink to="/" end className={linkClass}>
            Dashboard
          </NavLink>

          <div className={sectionTitle}>Penjualan Limbah</div>
          <NavLink to="/upload/sales" className={linkClass}>
            Unggah Invoice Penjualan
          </NavLink>
          <NavLink to="/invoices/sales" className={linkClass}>
            Daftar Invoice Penjualan
          </NavLink>

          <div className={sectionTitle}>Pembelian Limbah</div>
          <NavLink to="/upload/purchase" className={linkClass}>
            Unggah Invoice Pembelian
          </NavLink>
          <NavLink to="/invoices/purchase" className={linkClass}>
            Daftar Invoice Pembelian
          </NavLink>

          <div className={sectionTitle}>Master Data</div>
          <NavLink to="/master/factories" className={linkClass}>
            Pabrik / Peleburan
          </NavLink>
          <NavLink to="/master/scrap-types" className={linkClass}>
            Jenis Limbah
          </NavLink>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
          <div className="text-sm text-slate-500">
            Selamat datang, <span className="font-medium text-slate-800">{user?.full_name}</span>
            <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs uppercase">{user?.role}</span>
          </div>
          <button
            onClick={logout}
            className="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
          >
            Keluar
          </button>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
