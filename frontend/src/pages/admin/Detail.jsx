import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { api } from '../../api.js';
import { Lencana, Linimasa, Memuat, Peringatan } from '../../components/Umum.jsx';
import Peta from '../../components/Peta.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

export default function Detail() {
  const { id } = useParams();
  const [l, setL] = useState(null); const [galat, setGalat] = useState(''); const [ok, setOk] = useState('');
  const [status, setStatus] = useState(''); const [catatan, setCatatan] = useState(''); const [muat, setMuat] = useState(false); const [besar, setBesar] = useState(false);
  const ambil = () => api(`/admin/laporan/${id}`, { role: 'admin' }).then((r) => { setL(r); setStatus(r.status); }).catch((e) => setGalat(e.message));
  useEffect(() => { ambil(); }, [id]);

  const simpan = async (e) => {
    e.preventDefault(); setGalat(''); setOk(''); setMuat(true);
    try { await api(`/admin/laporan/${id}/status`, { method: 'PATCH', body: { status, catatan }, role: 'admin' }); setCatatan(''); setOk('Status laporan diperbarui dan tercatat di riwayat.'); await ambil(); }
    catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };
  if (!l) return galat ? <Peringatan>{galat}</Peringatan> : <Memuat />;

  return (
    <div className="space-y-4">
      <Link to="/petugas/laporan" className="inline-flex items-center gap-1 text-sm font-medium text-sky-700 hover:underline"><ArrowLeft size={15} />Kembali ke antrean</Link>
      <div className="flex flex-wrap items-center gap-3"><h1 className="font-mono text-2xl font-bold text-malam-900">{l.kode}</h1><Lencana status={l.status} /></div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-malam-900">Data laporan</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Kecamatan</dt><dd className="font-medium">{l.kecamatan}</dd></div>
              <div><dt className="text-slate-500">Jenis kerusakan</dt><dd className="font-medium">{KATEGORI[l.kategori]}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Lokasi</dt><dd className="font-medium">{l.lokasi_detail}</dd></div>
              <div><dt className="text-slate-500">Patokan</dt><dd>{l.patokan || '–'}</dd></div>
              <div><dt className="text-slate-500">Nomor tiang</dt><dd>{l.nomor_tiang || '–'}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Deskripsi</dt><dd>{l.deskripsi}</dd></div>
              <div><dt className="text-slate-500">Dilaporkan</dt><dd>{tgl(l.created_at, true)}</dd></div>
              <div><dt className="text-slate-500">Terakhir diperbarui</dt><dd>{tgl(l.updated_at, true)}</dd></div>
            </dl>
          </section>
          <section className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-malam-900">Pelapor</h2>
            <p className="mt-2 text-sm"><span className="font-medium">{l.pelapor}</span><br />{l.telepon_pelapor || 'Nomor telepon tidak diisi'}<br />{l.email_pelapor}</p>
          </section>
          <section className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-malam-900">Bukti foto dan titik lokasi</h2>
            {l.foto ? <button onClick={() => setBesar(true)} className="mt-3 block"><img src={`/uploads/${l.foto}`} alt="Foto bukti kerusakan" className="max-h-56 rounded-lg border border-slate-200" /><span className="mt-1 block text-xs text-sky-700">Klik untuk memperbesar</span></button> : <p className="mt-2 text-sm text-slate-500">Warga tidak melampirkan foto.</p>}
            {l.latitude ? (<div className="mt-4"><Peta lat={Number(l.latitude)} lng={Number(l.longitude)} tinggi={240} />
              <a className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-sky-700 hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${l.latitude},${l.longitude}`}><ExternalLink size={14} />Buka di Google Maps ({l.latitude}, {l.longitude})</a></div>)
              : <p className="mt-3 text-sm text-slate-500">Warga tidak menandai titik di peta. Gunakan detail lokasi dan patokan.</p>}
          </section>
        </div>
        <div className="space-y-4">
          <form onSubmit={simpan} className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-malam-900">Perbarui status</h2>
            <div className="mt-3 space-y-3">
              <Peringatan>{galat}</Peringatan><Peringatan jenis="ok">{ok}</Peringatan>
              <div><label className="label">Status baru</label><select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.teks}</option>)}</select></div>
              <div><label className="label">Catatan penanganan</label><textarea rows={3} maxLength={500} className="input" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Wajib diisi untuk status Selesai atau Ditolak. Catatan terlihat oleh pelapor." /></div>
              <button className="btn-daun w-full" disabled={muat}>{muat ? 'Menyimpan…' : 'Simpan status'}</button>
            </div>
          </form>
          <section className="rounded-lg bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-malam-900">Riwayat perubahan status</h2><Linimasa riwayat={l.riwayat} /></section>
        </div>
      </div>
      {besar && <button className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setBesar(false)} aria-label="Tutup"><img src={`/uploads/${l.foto}`} alt="Foto bukti diperbesar" className="max-h-full max-w-full rounded" /></button>}
    </div>
  );
}
