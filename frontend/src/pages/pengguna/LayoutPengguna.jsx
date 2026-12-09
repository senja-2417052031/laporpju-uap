import { Link, NavLink, Outlet } from 'react-router-dom';
import { Home, PlusCircle, ClipboardList, UserRound } from 'lucide-react';
import { Logo } from '../../components/Umum.jsx';
import Lonceng from '../../components/Lonceng.jsx';
import MenuAkun from '../../components/MenuAkun.jsx';
import { useSesi } from '../../sesi.jsx';

const menu = [
  { to: '/pengguna', teks: 'Beranda Peta', ikon: Home, end: true },
  { to: '/pengguna/lapor', teks: 'Formulir Laporan', ikon: PlusCircle },
  { to: '/pengguna/riwayat', teks: 'Riwayat Saya', ikon: ClipboardList },
  { to: '/pengguna/profil', teks: 'Profil', ikon: UserRound },
];

export default function LayoutPengguna() {
  const { sesi } = useSesi();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-3 text-sm">
            <Lonceng userId={sesi.pengguna.id} />
            <MenuAkun />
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
