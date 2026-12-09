import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { api } from '../../api.js';
import { Lencana, Linimasa, Memuat, Peringatan } from '../../components/Umum.jsx';
import Peta from '../../components/Peta.jsx';
import { KATEGORI, tgl } from '../../label.js';

export default function Detail() {
  const { id } = useParams(); const nav = useNavigate();
  const [l, setL] = useState(null); const [galat, setGalat] = useState('');
  useEffect(() => { api(`/warga/laporan/${id}`, { role: 'warga' }).then(setL).catch((e) => setGalat(e.message)); }, [id]);
  const batalkan = async () => {
    if (!window.confirm('Batalkan laporan ini? Laporan akan dihapus dan tidak dapat dikembalikan.')) return;
    try { await api(`/warga/laporan/${id}`, { method: 'DELETE', role: 'warga' }); nav('/warga/riwayat'); } catch (e) { setGalat(e.message); }
  };
  if (galat && !l) return <div className="space-y-4"><Peringatan>{galat}</Peringatan><Link to="/warga/riwayat" className="btn-garis">Kembali</Link></div>;
  if (!l) return <Memuat />;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/warga/riwayat" className="inline-flex items-center gap-1 text-sm font-medium text-daun-700 hover:underline"><ArrowLeft size={15} />Kembali ke riwayat</Link>
      <Peringatan>{galat}</Peringatan>
      <div className="kartu p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-mono text-lg font-bold text-malam-900">{l.kode}</p><Lencana status={l.status} /></div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Jenis kerusakan</dt><dd className="font-medium">{KATEGORI[l.kategori]}</dd></div>
          <div><dt className="text-slate-500">Dilaporkan</dt><dd className="font-medium">{tgl(l.created_at, true)}</dd></div>
          <div><dt className="text-slate-500">Kecamatan</dt><dd className="font-medium">{l.kecamatan}</dd></div>
          <div><dt className="text-slate-500">Nomor tiang</dt><dd className="font-medium">{l.nomor_tiang || '–'}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">Lokasi</dt><dd className="font-medium">{l.lokasi_detail}{l.patokan ? ` (${l.patokan})` : ''}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">Deskripsi</dt><dd>{l.deskripsi}</dd></div>
        </dl>
        {l.foto && <img src={`/uploads/${l.foto}`} alt="Foto kondisi lampu" className="mt-4 max-h-72 rounded-lg border border-slate-200" />}
        {l.latitude && <div className="mt-4"><Peta lat={Number(l.latitude)} lng={Number(l.longitude)} tinggi={200} /></div>}
      </div>
      {l.catatan_petugas && <div className="rounded-xl bg-daun-50 p-4 text-sm"><p className="font-semibold text-daun-800">Catatan petugas</p><p className="mt-1 text-slate-700">{l.catatan_petugas}</p></div>}
      <div className="kartu p-5"><h2 className="mb-4 font-semibold text-malam-900">Perkembangan penanganan</h2><Linimasa riwayat={l.riwayat} /></div>
      {l.status === 'menunggu' && <button onClick={batalkan} className="btn-garis !text-rose-700"><Trash2 size={15} />Batalkan laporan</button>}
    </div>
  );
}
