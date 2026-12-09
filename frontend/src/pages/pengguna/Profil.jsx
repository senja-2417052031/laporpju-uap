import { useState } from 'react';
import { api } from '../../api.js';
import { useSesi } from '../../sesi.jsx';
import { Medan, Peringatan } from '../../components/Umum.jsx';

export default function Profil() {
  const { sesi, ubahUser } = useSesi(); const u = sesi.pengguna;
  const [p, setP] = useState({ nama: u.nama, telepon: u.telepon || '' }); const [pw, setPw] = useState({ lama: '', baru: '' });
  const [m1, setM1] = useState({}); const [m2, setM2] = useState({});
  const simpan = async (e) => {
    e.preventDefault(); setM1({});
    try { const r = await api('/pengguna/profil', { method: 'PUT', body: p, role: 'pengguna' }); ubahUser('pengguna', r.user); setM1({ ok: 'Profil berhasil disimpan.' }); } catch (er) { setM1({ err: er.message }); }
  };
  const ganti = async (e) => {
    e.preventDefault(); setM2({});
    try { const r = await api('/pengguna/password', { method: 'PUT', body: pw, role: 'pengguna' }); setPw({ lama: '', baru: '' }); setM2({ ok: r.pesan }); } catch (er) { setM2({ err: er.message }); }
  };
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-malam-900">Profil</h1>
      <form onSubmit={simpan} className="kartu space-y-4 p-5">
        <h2 className="font-semibold text-malam-900">Data diri</h2>
        <Peringatan>{m1.err}</Peringatan><Peringatan jenis="ok">{m1.ok}</Peringatan>
        <Medan label="Email"><input className="input bg-slate-100" value={u.email} disabled /></Medan>
        <Medan label="Nama lengkap"><input required className="input" value={p.nama} onChange={(e) => setP({ ...p, nama: e.target.value })} /></Medan>
        <Medan label="Nomor telepon"><input className="input" value={p.telepon} onChange={(e) => setP({ ...p, telepon: e.target.value })} /></Medan>
        <button className="btn-daun">Simpan perubahan</button>
      </form>
      <form onSubmit={ganti} className="kartu space-y-4 p-5">
        <h2 className="font-semibold text-malam-900">Ubah kata sandi</h2>
        <Peringatan>{m2.err}</Peringatan><Peringatan jenis="ok">{m2.ok}</Peringatan>
        <Medan label="Kata sandi lama"><input type="password" required className="input" autoComplete="current-password" value={pw.lama} onChange={(e) => setPw({ ...pw, lama: e.target.value })} /></Medan>
        <Medan label="Kata sandi baru" bantu="Minimal 8 karakter, mengandung huruf dan angka."><input type="password" required className="input" autoComplete="new-password" value={pw.baru} onChange={(e) => setPw({ ...pw, baru: e.target.value })} /></Medan>
        <button className="btn-daun">Ubah kata sandi</button>
      </form>
    </div>
  );
}
