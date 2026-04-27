import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link ${isActive ? "nav-link-active" : "nav-link-idle"}`;

const sectionTitle =
  "px-3 pt-5 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-steel";

interface Props {
  onNavigate?: () => void;
}

export default function Sidebar({ onNavigate }: Props) {
  return (
    <>
      <div className="flex items-center gap-3 border-b border-graphite px-5 py-4">
        <img src="/logo.png" alt="Logo MAP" className="h-10 w-10 shrink-0" />
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">MAP</div>
          <div className="truncate text-sm font-semibold leading-tight text-silver">
            Manggala Agung Perkasa
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-2" onClick={onNavigate}>
        <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
        <div className={sectionTitle}>Penjualan</div>
        <NavLink to="/upload/sales" className={linkClass}>Unggah</NavLink>
        <NavLink to="/invoices/sales" className={linkClass}>Daftar</NavLink>
        <div className={sectionTitle}>Pembelian</div>
        <NavLink to="/upload/purchase" className={linkClass}>Unggah</NavLink>
        <NavLink to="/invoices/purchase" className={linkClass}>Daftar</NavLink>
        <div className={sectionTitle}>Master</div>
        <NavLink to="/master/factories" className={linkClass}>Pabrik</NavLink>
        <NavLink to="/master/scrap-types" className={linkClass}>Jenis Limbah</NavLink>
      </nav>
    </>
  );
}
