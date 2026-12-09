import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, PlusCircle, ClipboardList, UserRound, LogOut } from 'lucide-react';
import { Logo } from '../../components/Umum.jsx';
import { useSesi } from '../../sesi.jsx';

const menu = [
  { to: '/warga', teks: 'Ringkasan', ikon: Home, end: true },
  { to: '/warga/lapor', teks: 'Buat Laporan', ikon: PlusCircle },
  { to: '/warga/riwayat', teks: 'Riwayat', ikon: ClipboardList },
  { to: '/warga/profil', teks: 'Profil', ikon: UserRound },
];

export default function LayoutWarga() {
  const { sesi, keluar } = useSesi(); const nav = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">{sesi.warga.nama}</span>
            <button className="btn-garis !px-3 !py-1.5" onClick={() => { keluar('warga'); nav('/'); }}><LogOut size={15} />Keluar</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4">
          {menu.map(({ to, teks, ikon: Ikon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${isActive ? 'border-lampu-500 text-malam-900' : 'border-transparent text-slate-500 hover:text-malam-900'}`}>
              <Ikon size={16} />{teks}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8"><Outlet /></main>
    </div>
  );
}
