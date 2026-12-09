import { Link, NavLink, Outlet } from 'react-router-dom';
import { Logo } from '../components/Umum.jsx';
import MenuAkun from '../components/MenuAkun.jsx';
import { useSesi } from '../sesi.jsx';

export default function LayoutPublik() {
  const { sesi } = useSesi();
  const tautan = 'rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:text-malam-900';
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/"><Logo /></Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/lacak" className={tautan}>Cek Status</NavLink>
            {sesi.pengguna
              ? <div className="ml-2"><MenuAkun /></div>
              : <><NavLink to="/login" className={tautan}>Masuk</NavLink><Link to="/register" className="btn-daun ml-1">Daftar</Link></>}
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-malam-900 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>Layanan pelaporan lampu jalan untuk warga Kota Bandar Lampung</p>
          <p className="text-slate-400">© 2026 LaporPJU</p>
        </div>
      </footer>
    </div>
  );
}
