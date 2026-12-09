import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { api } from '../../api.js';
import { Lencana, Linimasa, Memuat, Peringatan, SalinKode, Urgensi } from '../../components/Umum.jsx';
import Peta from '../../components/Peta.jsx';
import CatatanPilihan from '../../components/CatatanPilihan.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

// Detail laporan dalam bentuk panel geser dari kanan.
export default function DetailModal({ id, tutup, berubah, ganti }) {
  const [serupa, setSerupa] = useState([]);
  const [l, setL] = useState(null); const [galat, setGalat] = useState(''); const [ok, setOk] = useState('');
  const [status, setStatus] = useState(''); const [urgensi, setUrgensi] = useState('normal'); const [catatan, setCatatan] = useState('');
  const [muat, setMuat] = useState(false); const [besar, setBesar] = useState(false);

  const ambil = () => api(`/admin/laporan/${id}`, { role: 'admin' }).then((r) => { setL(r); setStatus(r.status); setUrgensi(r.urgensi); }).catch((e) => setGalat(e.message));
  useEffect(() => { setL(null); setGalat(''); setOk(''); setCatatan(''); ambil(); }, [id]);
  useEffect(() => { setSerupa([]); api(`/admin/laporan/${id}/serupa`, { role: 'admin' }).then(setSerupa).catch(() => {}); }, [id]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && tutup(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);

  const simpan = async (e) => {
    e.preventDefault(); setGalat(''); setOk(''); setMuat(true);
    try { const r = await api(`/admin/laporan/${id}/status`, { method: 'PATCH', body: { status, urgensi, catatan }, role: 'admin' }); setCatatan(''); setOk(r.pesan); await ambil(); berubah(); }
    catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50" onClick={tutup}>
      <aside role="dialog" aria-label="Detail laporan" className="h-full w-full max-w-xl overflow-y-auto bg-slate-100 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between bg-malam-900 px-5 py-3 text-white">
          <div className="flex items-center gap-3"><h2 className="font-mono text-lg font-bold">{l ? l.kode : 'Detail laporan'}</h2>{l && <SalinKode kode={l.kode} gelap />}</div>
          <button onClick={tutup} aria-label="Tutup" className="rounded p-1 hover:bg-white/10"><X size={20} /></button>
        </div>
        {!l ? (galat ? <div className="p-5"><Peringatan>{galat}</Peringatan></div> : <Memuat />) : (
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2"><Lencana status={l.status} /><Urgensi nilai={l.urgensi} /></div>
            <section className="rounded-lg bg-white p-4 shadow-sm">
              <h3 className="font-semibold text-malam-900">Data laporan</h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-slate-500">Kategori</dt><dd className="font-medium">{KATEGORI[l.kategori]}</dd></div>
                <div><dt className="text-slate-500">Dilaporkan</dt><dd className="font-medium">{tgl(l.created_at, true)}</dd></div>
                <div><dt className="text-slate-500">Kota</dt><dd className="font-medium">{l.kota}</dd></div>
                <div><dt className="text-slate-500">Kecamatan</dt><dd className="font-medium">{l.kecamatan}</dd></div>
                <div className="sm:col-span-2"><dt className="text-slate-500">Kelurahan dan patokan</dt><dd className="font-medium">{l.lokasi_detail}</dd></div>
                <div className="sm:col-span-2"><dt className="text-slate-500">Deskripsi</dt><dd>{l.deskripsi}</dd></div>
              </dl>
            </section>
            <section className="rounded-lg bg-white p-4 shadow-sm">
              <h3 className="font-semibold text-malam-900">Pelapor</h3>
              <p className="mt-2 text-sm"><span className="font-medium">{l.pelapor}</span><br />{l.telepon_pelapor || 'Nomor telepon tidak diisi'}<br />{l.email_pelapor}</p>
            </section>
            <section className="rounded-lg bg-white p-4 shadow-sm">
              <h3 className="font-semibold text-malam-900">Foto bukti dan koordinat</h3>
              {l.foto ? <button onClick={() => setBesar(true)} className="mt-3 block text-left"><img src={l.foto} alt="Foto bukti kerusakan" className="max-h-52 rounded-lg border border-slate-200" /><span className="mt-1 block text-xs text-sky-700">Klik untuk memperbesar</span></button> : <p className="mt-2 text-sm text-slate-500">Pengguna tidak melampirkan foto.</p>}
              {l.latitude ? (<div className="mt-4"><Peta lat={Number(l.latitude)} lng={Number(l.longitude)} tinggi={200} />
                <a className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-sky-700 hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${l.latitude},${l.longitude}`}><ExternalLink size={14} />Buka di Google Maps ({l.latitude}, {l.longitude})</a></div>)
                : <p className="mt-3 text-sm text-slate-500">Pengguna tidak menandai titik di peta. Gunakan kelurahan dan patokan.</p>}
            </section>
            {serupa.length > 0 && (
              <section className="rounded-lg border border-amber-300 bg-amber-50 p-4">
                <h3 className="font-semibold text-malam-900">Laporan lain di sekitar titik ini (radius 50 m)</h3>
                <p className="mt-1 text-xs text-slate-600">Kemungkinan laporan ganda untuk lampu yang sama.</p>
                <ul className="mt-3 space-y-2">
                  {serupa.map((x) => (
                    <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-white p-2 text-sm">
                      <div><span className="font-mono text-xs font-semibold">{x.kode}</span> · {KATEGORI[x.kategori]} · {x.jarak} m<div className="mt-1"><Lencana status={x.status} /></div></div>
                      {ganti && <button type="button" onClick={() => ganti(x.id)} className="font-semibold text-sky-700 hover:underline">Buka</button>}
                    </li>
                  ))}
                </ul>
                {l.status !== 'ditolak' && <button type="button" onClick={() => setStatus('ditolak')} className="btn-garis mt-3 !py-1.5">Siapkan penolakan sebagai duplikat</button>}
                <p className="mt-1 text-xs text-slate-500">Tombol di atas hanya mengisi form Tindak lanjut. Klik Simpan perubahan untuk menerapkannya.</p>
              </section>
            )}
            <form onSubmit={simpan} className="space-y-3 rounded-lg bg-white p-4 shadow-sm">
              <h3 className="font-semibold text-malam-900">Tindak lanjut</h3>
              <Peringatan>{galat}</Peringatan><Peringatan jenis="ok">{ok}</Peringatan>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="label">Status</label><select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.teks}</option>)}</select></div>
                <div><label className="label">Urgensi</label><select className="input" value={urgensi} onChange={(e) => setUrgensi(e.target.value)}><option value="normal">Normal</option><option value="prioritas">Prioritas</option></select></div>
              </div>
              <div><label className="label">Catatan untuk pelapor</label><CatatanPilihan status={status} nilai={catatan} ubah={setCatatan} /></div>
              {l.catatan_petugas && <p className="rounded bg-slate-50 p-2 text-xs text-slate-600">Catatan terakhir: {l.catatan_petugas}</p>}
              <button className="btn-daun w-full" disabled={muat}>{muat ? 'Menyimpan…' : 'Simpan perubahan'}</button>
            </form>
            <section className="rounded-lg bg-white p-4 shadow-sm"><h3 className="mb-4 font-semibold text-malam-900">Riwayat perubahan status</h3><Linimasa riwayat={l.riwayat} /></section>
          </div>
        )}
      </aside>
      {besar && <button className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-4" onClick={(e) => { e.stopPropagation(); setBesar(false); }} aria-label="Tutup foto"><img src={l.foto} alt="Foto bukti diperbesar" className="max-h-full max-w-full rounded" /></button>}
    </div>
  );
}
