import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListChecks, Map as IkonPeta, Activity, LogOut, Menu, X } from 'lucide-react';
import { Logo } from '../../components/Umum.jsx';
import { useSesi } from '../../sesi.jsx';

const menu = [
  { to: '/admin', teks: 'Ringkasan', ikon: LayoutDashboard, end: true },
  { to: '/admin/laporan', teks: 'Laporan Masuk', ikon: ListChecks },
  { to: '/admin/peta', teks: 'Peta Sebaran', ikon: IkonPeta },
  { to: '/admin/sistem', teks: 'Status Sistem', ikon: Activity },
];

export default function LayoutAdmin() {
  const { sesi, keluar } = useSesi(); const nav = useNavigate(); const [buka, setBuka] = useState(false);
  const isi = (
    <div className="flex h-full flex-col bg-malam-900 p-4 text-slate-300">
      <div className="mb-6 px-2 pt-1"><Logo gelap /><p className="mt-1 text-xs text-slate-500">Admin</p></div>
      <nav className="flex-1 space-y-1">
        {menu.map(({ to, teks, ikon: Ikon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setBuka(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-malam-700 text-white' : 'hover:bg-malam-800'}`}><Ikon size={18} />{teks}</NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 pt-4">
        <p className="truncate px-2 text-sm font-medium text-white">{sesi.admin.nama}</p><p className="truncate px-2 text-xs text-slate-500">{sesi.admin.email}</p>
        <button onClick={() => { keluar('admin'); nav('/admin/login'); }} className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-malam-800"><LogOut size={18} />Keluar</button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{isi}</aside>
      <div className="flex items-center justify-between bg-malam-900 px-4 py-3 lg:hidden"><Logo gelap /><button aria-label="Menu" onClick={() => setBuka(true)} className="text-white"><Menu /></button></div>
      {buka && <div className="fixed inset-0 z-40 flex lg:hidden"><div className="w-64">{isi}</div><button aria-label="Tutup menu" className="flex-1 bg-black/50 p-3 text-left text-white" onClick={() => setBuka(false)}><X /></button></div>}
      <main className="min-w-0 p-4 sm:p-6"><Outlet /></main>
    </div>
  );
}
