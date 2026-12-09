import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useSesi } from '../../sesi.jsx';
import { Memuat, Peringatan } from '../../components/Umum.jsx';
import { tgl } from '../../label.js';

export default function Akun() {
  const { sesi } = useSesi();
  const [daftar, setDaftar] = useState(null); const [f, setF] = useState({ nama: '', email: '', telepon: '', password: '' });
  const [galat, setGalat] = useState(''); const [ok, setOk] = useState('');
  const ambil = () => api('/admin/petugas', { role: 'admin' }).then(setDaftar).catch((e) => setGalat(e.message));
  useEffect(() => { ambil(); }, []);
  const tambah = async (e) => {
    e.preventDefault(); setGalat(''); setOk('');
    try { const r = await api('/admin/petugas', { method: 'POST', body: f, role: 'admin' }); setOk(r.pesan); setF({ nama: '', email: '', telepon: '', password: '' }); ambil(); } catch (er) { setGalat(er.message); }
  };
  const alih = async (u) => { setGalat(''); setOk(''); try { await api(`/admin/petugas/${u.id}/aktif`, { method: 'PATCH', body: { aktif: !u.aktif }, role: 'admin' }); ambil(); } catch (er) { setGalat(er.message); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-malam-900">Akun petugas</h1>
      <Peringatan>{galat}</Peringatan><Peringatan jenis="ok">{ok}</Peringatan>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
          {!daftar ? <Memuat /> : (
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Dibuat</th><th className="px-4 py-3">Status</th><th /></tr></thead>
              <tbody className="divide-y divide-slate-100">{daftar.map((u) => (
                <tr key={u.id}><td className="px-4 py-3"><p className="font-medium">{u.nama}</p><p className="text-slate-500">{u.email}</p></td><td className="px-4 py-3">{tgl(u.created_at)}</td>
                  <td className="px-4 py-3">{u.aktif ? 'Aktif' : 'Nonaktif'}</td>
                  <td className="px-4 py-3 text-right">{u.id !== sesi.admin.id && <button onClick={() => alih(u)} className="font-semibold text-sky-700 hover:underline">{u.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>}</td></tr>
              ))}</tbody>
            </table>
          )}
        </div>
        <form onSubmit={tambah} className="space-y-3 rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-malam-900">Tambah petugas</h2>
          <div><label className="label">Nama lengkap</label><input required className="input" value={f.nama} onChange={set('nama')} /></div>
          <div><label className="label">Email</label><input type="email" required className="input" value={f.email} onChange={set('email')} /></div>
          <div><label className="label">Telepon</label><input className="input" value={f.telepon} onChange={set('telepon')} /></div>
          <div><label className="label">Kata sandi awal</label><input type="password" required className="input" autoComplete="new-password" value={f.password} onChange={set('password')} /></div>
          <button className="btn-daun w-full">Tambah akun</button>
        </form>
      </div>
    </div>
  );
}
