import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { api } from '../api.js';
import { Lencana } from './Umum.jsx';
import { tgl } from '../label.js';

// Notifikasi dalam aplikasi untuk Pengguna: perubahan status dari Admin.
export default function Lonceng({ userId }) {
  const kunci = `lpju_notif_${userId}`;
  const [daftar, setDaftar] = useState([]); const [buka, setBuka] = useState(false);
  const [dilihat, setDilihat] = useState(Number(localStorage.getItem(kunci) || 0));

  const muat = () => api('/pengguna/notifikasi', { role: 'pengguna' }).then(setDaftar).catch(() => {});
  useEffect(() => { muat(); const t = setInterval(muat, 30000); return () => clearInterval(t); }, []);

  const belum = daftar.filter((n) => n.id > dilihat).length;
  const tutup = () => {
    setBuka(false);
    if (daftar.length) { const maks = Math.max(...daftar.map((n) => n.id)); localStorage.setItem(kunci, String(maks)); setDilihat(maks); }
  };

  return (
    <div className="relative">
      <button onClick={() => (buka ? tutup() : (muat(), setBuka(true)))} aria-label={`Notifikasi, ${belum} belum dibaca`} className="relative rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50">
        <Bell size={18} />
        {belum > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{belum > 9 ? '9+' : belum}</span>}
      </button>
      {buka && (
        <>
          <button className="fixed inset-0 z-30 cursor-default" aria-label="Tutup notifikasi" onClick={tutup} />
          <div className="absolute right-0 z-40 mt-2 w-80 max-w-[85vw] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <p className="border-b border-slate-200 px-4 py-2.5 text-sm font-semibold text-malam-900">Pembaruan laporan</p>
            {daftar.length === 0 ? <p className="px-4 py-8 text-center text-sm text-slate-500">Belum ada pembaruan dari Admin.</p> : (
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {daftar.map((n) => (
                  <li key={n.id}><Link to={`/pengguna/riwayat/${n.laporan_id}`} onClick={tutup} className={`block px-4 py-3 text-sm hover:bg-slate-50 ${n.id > dilihat ? 'bg-amber-50/60' : ''}`}>
                    <div className="flex items-center justify-between gap-2"><span className="font-mono text-xs font-semibold">{n.kode}</span><Lencana status={n.status} /></div>
                    {n.catatan && <p className="mt-1 line-clamp-2 text-slate-700">{n.catatan}</p>}
                    <p className="mt-1 text-xs text-slate-500">{tgl(n.created_at, true)}</p>
                  </Link></li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
