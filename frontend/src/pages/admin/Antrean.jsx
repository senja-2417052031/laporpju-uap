import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Search, Image as Gambar, MapPin } from 'lucide-react';
import { api, unduhCsv } from '../../api.js';
import { Kosong, Lencana, Memuat, Peringatan, Urgensi } from '../../components/Umum.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';
import DetailModal from './DetailModal.jsx';
import CatatanPilihan from '../../components/CatatanPilihan.jsx';

export default function Antrean() {
  const [params] = useSearchParams();
  const [kec, setKec] = useState([]);
  const [f, setF] = useState({ q: params.get('q') || '', status: params.get('status') || '', kecamatan: '', kategori: '', urgensi: params.get('urgensi') || '', urut: 'terbaru', halaman: 1 });
  const [pilih, setPilih] = useState([]); const [massal, setMassal] = useState({ status: 'diproses', catatan: '' }); const [infoMassal, setInfoMassal] = useState({}); const [prosesMassal, setProsesMassal] = useState(false);
  const [d, setD] = useState(null); const [galat, setGalat] = useState(''); const [buka, setBuka] = useState(null); const [muatUlang, setMuatUlang] = useState(0);
  const ubah = (k, v) => { setPilih([]); setF((x) => ({ ...x, [k]: v, halaman: k === 'halaman' ? v : 1 })); };
  const query = (obj) => { const s = new URLSearchParams(); Object.entries(obj).forEach(([k, v]) => v && s.set(k, v)); return s.toString(); };

  useEffect(() => { api('/publik/wilayah').then((w) => setKec(w.kecamatan)).catch(() => {}); }, []);
  useEffect(() => {
    const t = setTimeout(() => api(`/admin/laporan?${query(f)}`, { role: 'admin' }).then((r) => { setD(r); setGalat(''); }).catch((e) => setGalat(e.message)), 250);
    return () => clearTimeout(t);
  }, [f, muatUlang]);
  const unduh = () => { const { halaman, urut, ...sisa } = f; unduhCsv(query(sisa), 'admin').catch((e) => setGalat(e.message)); };
  const semua = d && d.data.length > 0 && d.data.every((l) => pilih.includes(l.id));
  const alihSemua = () => setPilih(semua ? [] : d.data.map((l) => l.id));
  const alih = (id) => setPilih((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const terapkan = async (e) => {
    e.preventDefault(); setInfoMassal({}); setProsesMassal(true);
    try {
      const r = await api('/admin/laporan-massal/status', { method: 'PATCH', body: { ids: pilih, ...massal }, role: 'admin' });
      setInfoMassal({ ok: r.pesan }); setPilih([]); setMassal({ ...massal, catatan: '' }); setMuatUlang((n) => n + 1);
    } catch (er) { setInfoMassal({ err: er.message }); } finally { setProsesMassal(false); }
  };
  const jmlHalaman = d ? Math.max(1, Math.ceil(d.total / d.batas)) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold text-malam-900">Laporan masuk</h1>
        <button onClick={unduh} className="btn-garis"><Download size={16} />Ekspor CSV</button></div>
      <div className="grid gap-3 rounded-lg bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2"><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-9" placeholder="Kode tiket, nama pelapor, alamat" value={f.q} onChange={(e) => ubah('q', e.target.value)} /></div>
        <select className="input" value={f.kecamatan} onChange={(e) => ubah('kecamatan', e.target.value)} aria-label="Kecamatan"><option value="">Semua kecamatan</option>{kec.map((k) => <option key={k}>{k}</option>)}</select>
        <select className="input" value={f.kategori} onChange={(e) => ubah('kategori', e.target.value)} aria-label="Kategori"><option value="">Semua kategori</option>{Object.entries(KATEGORI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input" value={f.urgensi} onChange={(e) => ubah('urgensi', e.target.value)} aria-label="Urgensi"><option value="">Semua urgensi</option><option value="prioritas">Prioritas</option><option value="normal">Normal</option></select>
        <select className="input" value={f.status} onChange={(e) => ubah('status', e.target.value)} aria-label="Status"><option value="">Semua status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.teks}</option>)}</select>
      </div>
      <div className="flex justify-end text-sm"><label className="flex items-center gap-2 text-slate-600">Urutkan
        <select className="input !w-auto !py-1.5" value={f.urut} onChange={(e) => ubah('urut', e.target.value)}><option value="terbaru">Tanggal terbaru</option><option value="terlama">Tanggal terlama</option><option value="urgensi">Urgensi tertinggi</option></select></label></div>
      <Peringatan>{galat}</Peringatan>
      <Peringatan jenis="ok">{infoMassal.ok}</Peringatan><Peringatan>{infoMassal.err}</Peringatan>
      {pilih.length > 0 && (
        <form onSubmit={terapkan} className="flex flex-wrap items-end gap-3 rounded-lg border border-sky-200 bg-sky-50 p-4">
          <p className="text-sm font-semibold text-malam-900">{pilih.length} laporan dipilih</p>
          <div><label className="label">Ubah status menjadi</label><select className="input" value={massal.status} onChange={(e) => setMassal({ ...massal, status: e.target.value })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.teks}</option>)}</select></div>
          <div className="min-w-[260px] flex-1"><label className="label">Catatan untuk semua laporan terpilih</label><CatatanPilihan status={massal.status} nilai={massal.catatan} ubah={(v) => setMassal((m) => ({ ...m, catatan: v }))} /></div>
          <button className="btn-daun" disabled={prosesMassal}>{prosesMassal ? 'Memproses…' : 'Terapkan'}</button>
          <button type="button" className="btn-garis" onClick={() => setPilih([])}>Batal pilih</button>
        </form>
      )}
      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        {!d ? <Memuat /> : d.data.length === 0 ? <Kosong judul="Tidak ada laporan yang cocok" isi="Longgarkan filter atau kata kunci pencarian." /> : (
          <table className="w-full min-w-[940px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600"><tr><th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Pilih semua di halaman ini" checked={!!semua} onChange={alihSemua} /></th>{['Kode tiket', 'Lokasi', 'Kategori', 'Pelapor', 'Tanggal', 'Urgensi', 'Status', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {d.data.map((l) => (
                <tr key={l.id} className={`hover:bg-slate-50 ${l.urgensi === 'prioritas' && ['menunggu', 'diproses'].includes(l.status) ? 'bg-red-50/40' : ''}`}>
                  <td className="px-4 py-3"><input type="checkbox" aria-label={`Pilih ${l.kode}`} checked={pilih.includes(l.id)} onChange={() => alih(l.id)} /></td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{l.kode}</td>
                  <td className="px-4 py-3"><p className="font-medium">{l.kecamatan}</p><p className="max-w-[240px] truncate text-slate-500">{l.lokasi_detail}</p>
                    <p className="mt-0.5 flex gap-2 text-xs text-slate-400">{l.foto && <span className="flex items-center gap-1"><Gambar size={12} />foto</span>}{l.latitude && <span className="flex items-center gap-1"><MapPin size={12} />koordinat</span>}</p></td>
                  <td className="px-4 py-3">{KATEGORI[l.kategori]}</td>
                  <td className="px-4 py-3">{l.pelapor}</td>
                  <td className="whitespace-nowrap px-4 py-3">{tgl(l.created_at)}</td>
                  <td className="px-4 py-3"><Urgensi nilai={l.urgensi} /></td>
                  <td className="px-4 py-3"><Lencana status={l.status} /></td>
                  <td className="px-4 py-3"><button onClick={() => setBuka(l.id)} className="font-semibold text-sky-700 hover:underline">Tindak lanjut</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {d && d.total > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{d.total} laporan · halaman {d.halaman} dari {jmlHalaman}</span>
          <div className="flex gap-2"><button className="btn-garis !py-1.5" disabled={d.halaman <= 1} onClick={() => ubah('halaman', d.halaman - 1)}>Sebelumnya</button>
            <button className="btn-garis !py-1.5" disabled={d.halaman >= jmlHalaman} onClick={() => ubah('halaman', d.halaman + 1)}>Berikutnya</button></div>
        </div>
      )}
      {buka && <DetailModal id={buka} tutup={() => setBuka(null)} berubah={() => setMuatUlang((n) => n + 1)} ganti={setBuka} />}
    </div>
  );
}
