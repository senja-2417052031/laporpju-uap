import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useSesi } from '../sesi.jsx';
import { Medan, Peringatan } from '../components/Umum.jsx';

export default function DaftarPengguna() {
  const [f, setF] = useState({ nama: '', email: '', telepon: '', password: '', ulang: '' });
  const [galat, setGalat] = useState(''); const [muat, setMuat] = useState(false);
  const { simpan } = useSesi(); const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const kirim = async (e) => {
    e.preventDefault(); setGalat('');
    if (f.password !== f.ulang) return setGalat('Kata sandi dan pengulangannya tidak sama.');
    setMuat(true);
    try { const r = await api('/auth/register', { method: 'POST', body: f }); simpan('pengguna', r.token, r.user); nav('/pengguna', { replace: true }); }
    catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="kartu p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-malam-900">Buat akun pengguna</h1>
        <p className="mt-1 text-sm text-slate-600">Akun diperlukan agar riwayat laporan Anda tersimpan.</p>
        <form onSubmit={kirim} className="mt-6 space-y-4">
          <Peringatan>{galat}</Peringatan>
          <Medan label="Nama lengkap"><input required className="input" autoComplete="name" value={f.nama} onChange={set('nama')} /></Medan>
          <Medan label="Email"><input type="email" required className="input" autoComplete="email" value={f.email} onChange={set('email')} /></Medan>
          <Medan label="Nomor telepon (opsional)" bantu="Dipakai admin bila perlu menghubungi Anda. Contoh: 081234567890"><input className="input" inputMode="tel" autoComplete="tel" value={f.telepon} onChange={set('telepon')} /></Medan>
          <Medan label="Kata sandi" bantu="Minimal 8 karakter, mengandung huruf dan angka."><input type="password" required className="input" autoComplete="new-password" value={f.password} onChange={set('password')} /></Medan>
          <Medan label="Ulangi kata sandi"><input type="password" required className="input" autoComplete="new-password" value={f.ulang} onChange={set('ulang')} /></Medan>
          <button className="btn-daun w-full" disabled={muat}>{muat ? 'Memproses…' : 'Daftar'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">Sudah punya akun? <Link to="/login" className="font-semibold text-daun-700 hover:underline">Masuk</Link></p>
      </div>
    </div>
  );
}
