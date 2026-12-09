import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { api } from '../../api.js';
import { useSesi } from '../../sesi.jsx';
import { Logo, Peringatan } from '../../components/Umum.jsx';

export default function MasukAdmin() {
  const [f, setF] = useState({ email: '', password: '' }); const [galat, setGalat] = useState(''); const [muat, setMuat] = useState(false);
  const { sesi, siap, simpan } = useSesi(); const nav = useNavigate();
  if (siap && sesi.admin) return <Navigate to="/admin" replace />;
  const kirim = async (e) => {
    e.preventDefault(); setGalat(''); setMuat(true);
    try { const r = await api('/auth/admin/login', { method: 'POST', body: f }); simpan('admin', r.token, r.user); nav('/admin', { replace: true }); }
    catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-malam-900 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Logo gelap /></div>
        <form onSubmit={kirim} className="space-y-4 rounded-xl bg-malam-800 p-6 ring-1 ring-white/10">
          <div className="flex items-center gap-2 text-white"><ShieldCheck size={20} className="text-lampu-400" /><h1 className="text-lg font-bold">Masuk Admin</h1></div>
          <p className="text-sm text-slate-400">Halaman ini khusus Admin. Pengguna silakan masuk melalui halaman Masuk di beranda.</p>
          <Peringatan>{galat}</Peringatan>
          <div><label className="mb-1 block text-sm font-medium text-slate-300">Email</label>
            <input type="email" required autoComplete="username" className="w-full rounded-lg border border-white/15 bg-malam-900 px-3 py-2.5 text-sm text-white outline-none focus:border-lampu-400" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="mb-1 block text-sm font-medium text-slate-300">Kata sandi</label>
            <input type="password" required autoComplete="current-password" className="w-full rounded-lg border border-white/15 bg-malam-900 px-3 py-2.5 text-sm text-white outline-none focus:border-lampu-400" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          <button className="btn-lampu w-full" disabled={muat}>{muat ? 'Memproses…' : 'Masuk'}</button>
        </form>
        <p className="mt-4 text-center text-sm"><Link to="/" className="text-slate-400 hover:text-white">Kembali ke beranda</Link></p>
      </div>
    </div>
  );
}
