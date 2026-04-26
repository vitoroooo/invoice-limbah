import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../lib/auth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link ${isActive ? "nav-link-active" : "nav-link-idle"}`;

const sectionTitle =
  "px-3 pt-5 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-steel";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-jet text-silver">
      <aside className="flex w-64 shrink-0 flex-col border-r border-graphite bg-shield">
        <div className="border-b border-graphite px-5 py-5">
          <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">PT Peleburan</div>
          <div className="mt-1 text-lg font-semibold text-silver">Invoice Limbah</div>
        </div>
        <nav className="flex-1 px-3 pb-4 pt-2">
          <NavLink to="/" end className={linkClass}>Dashboard</NavLink>

          <div className={sectionTitle}>Penjualan Limbah</div>
          <NavLink to="/upload/sales" className={linkClass}>Unggah Invoice Penjualan</NavLink>
          <NavLink to="/invoices/sales" className={linkClass}>Daftar Invoice Penjualan</NavLink>

          <div className={sectionTitle}>Pembelian Limbah</div>
          <NavLink to="/upload/purchase" className={linkClass}>Unggah Invoice Pembelian</NavLink>
          <NavLink to="/invoices/purchase" className={linkClass}>Daftar Invoice Pembelian</NavLink>

          <div className={sectionTitle}>Master Data</div>
          <NavLink to="/master/factories" className={linkClass}>Pabrik / Peleburan</NavLink>
          <NavLink to="/master/scrap-types" className={linkClass}>Jenis Limbah</NavLink>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-graphite bg-shield px-6 py-4">
          <div className="text-sm text-platinum">
            Selamat datang, <span className="font-semibold text-silver">{user?.full_name}</span>
            <span className="badge-role ml-3">{user?.role}</span>
          </div>
          <button onClick={logout} className="btn-secondary">Keluar</button>
        </header>
        <main className="flex-1 overflow-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
