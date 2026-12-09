import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Map as IkonPeta, ClipboardList, UserRound, LogOut } from 'lucide-react';
import { useSesi } from '../sesi.jsx';

// Tombol akun di pojok kanan atas: tanda bahwa Pengguna sudah masuk, berisi pintasan dan tombol keluar.
export default function MenuAkun() {
  const { sesi, keluar } = useSesi(); const nav = useNavigate(); const [buka, setBuka] = useState(false);
  const u = sesi.pengguna;
  useEffect(() => {
    if (!buka) return;
    const esc = (e) => e.key === 'Escape' && setBuka(false);
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, [buka]);
  if (!u) return null;

  const tautan = 'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100';
  return (
    <div className="relative">
      <button onClick={() => setBuka(!buka)} aria-haspopup="menu" aria-expanded={buka} aria-label="Menu akun"
        className="flex items-center gap-2 rounded-full border border-slate-300 bg-white py-1 pl-1 pr-3 hover:bg-slate-50">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-malam-900 text-sm font-extrabold uppercase text-lampu-400">{u.nama.trim()[0]}</span>
        <span className="hidden max-w-[110px] truncate text-sm font-semibold text-malam-900 sm:inline">{u.nama.split(' ')[0]}</span>
        <ChevronDown size={15} className={`text-slate-500 transition ${buka ? 'rotate-180' : ''}`} />
      </button>
      {buka && (
        <>
          <button className="fixed inset-0 z-30 cursor-default" aria-label="Tutup menu akun" onClick={() => setBuka(false)} />
          <div role="menu" className="absolute right-0 z-40 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
            <div className="border-b border-slate-100 px-3 pb-2.5 pt-1.5">
              <p className="truncate text-sm font-bold text-malam-900">{u.nama}</p>
              <p className="truncate text-xs text-slate-500">{u.email}</p>
              <span className="mt-1.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Sudah masuk sebagai Pengguna</span>
            </div>
            <div className="mt-1.5">
              <Link role="menuitem" to="/pengguna" onClick={() => setBuka(false)} className={tautan}><IkonPeta size={16} />Beranda Peta</Link>
              <Link role="menuitem" to="/pengguna/riwayat" onClick={() => setBuka(false)} className={tautan}><ClipboardList size={16} />Riwayat Saya</Link>
              <Link role="menuitem" to="/pengguna/profil" onClick={() => setBuka(false)} className={tautan}><UserRound size={16} />Profil</Link>
              <button role="menuitem" onClick={() => { setBuka(false); keluar('pengguna'); nav('/'); }} className={`${tautan} w-full text-rose-700 hover:bg-rose-50`}><LogOut size={16} />Keluar</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
