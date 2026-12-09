import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useSesi } from '../sesi.jsx';
import { Medan, Peringatan } from '../components/Umum.jsx';

export default function MasukPengguna() {
  const [f, setF] = useState({ email: '', password: '' }); const [galat, setGalat] = useState(''); const [muat, setMuat] = useState(false);
  const { simpan } = useSesi(); const nav = useNavigate(); const lok = useLocation();
  const kirim = async (e) => {
    e.preventDefault(); setGalat(''); setMuat(true);
    try { const r = await api('/auth/login', { method: 'POST', body: f }); simpan('pengguna', r.token, r.user); nav(lok.state?.dari?.startsWith('/pengguna') ? lok.state.dari : '/pengguna', { replace: true }); }
    catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="kartu p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-malam-900">Masuk ke akun Anda</h1>
        <p className="mt-1 text-sm text-slate-600">Masuk untuk membuat laporan dan melihat riwayatnya.</p>
        <form onSubmit={kirim} className="mt-6 space-y-4">
          <Peringatan>{galat}</Peringatan>
          <Medan label="Email"><input type="email" required className="input" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Medan>
          <Medan label="Kata sandi"><input type="password" required className="input" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Medan>
          <button className="btn-daun w-full" disabled={muat}>{muat ? 'Memproses…' : 'Masuk'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">Belum punya akun? <Link to="/register" className="font-semibold text-daun-700 hover:underline">Daftar di sini</Link></p>
      </div>
    </div>
  );
}
