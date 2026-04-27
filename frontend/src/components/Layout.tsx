import { useState } from "react";
import { Outlet } from "react-router-dom";

import { useAuth } from "../lib/auth";
import Sidebar from "./Sidebar";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="flex min-h-screen bg-jet text-silver">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-graphite bg-shield md:flex">
        <Sidebar />
      </aside>
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={close} aria-hidden />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-graphite bg-shield shadow-elev md:hidden">
            <Sidebar onNavigate={close} />
          </aside>
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-graphite bg-shield px-4 py-3 md:px-6 md:py-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
            className="btn-secondary !px-3 !py-2 md:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="min-w-0 flex-1 truncate text-sm text-platinum">
            <span className="hidden sm:inline">Halo, </span>
            <span className="font-semibold text-silver">{user?.full_name}</span>
            <span className="badge-role ml-2">{user?.role}</span>
          </div>
          <button onClick={logout} className="btn-secondary">Keluar</button>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
