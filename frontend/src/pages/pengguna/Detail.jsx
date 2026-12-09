import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, RotateCcw, Printer } from 'lucide-react';
import { api } from '../../api.js';
import { Logo, Lencana, Linimasa, Memuat, Peringatan, SalinKode, Urgensi } from '../../components/Umum.jsx';
import Peta from '../../components/Peta.jsx';
import { KATEGORI, tgl } from '../../label.js';

export default function Detail() {
  const { id } = useParams(); const nav = useNavigate();
  const [l, setL] = useState(null); const [galat, setGalat] = useState('');
  useEffect(() => { api(`/pengguna/laporan/${id}`, { role: 'pengguna' }).then(setL).catch((e) => setGalat(e.message)); }, [id]);
  const batalkan = async () => {
    if (!window.confirm('Batalkan laporan ini? Laporan akan dihapus dan tidak dapat dikembalikan.')) return;
    try { await api(`/pengguna/laporan/${id}`, { method: 'DELETE', role: 'pengguna' }); nav('/pengguna/riwayat'); } catch (e) { setGalat(e.message); }
  };
  if (galat && !l) return <div className="space-y-4"><Peringatan>{galat}</Peringatan><Link to="/pengguna/riwayat" className="btn-garis">Kembali</Link></div>;
  if (!l) return <Memuat />;
  const laporLagi = () => nav('/pengguna/lapor', { state: { salin: l } });
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="hidden items-center justify-between border-b border-slate-300 pb-3 print:flex"><Logo /><div className="text-right text-sm"><p className="font-bold">Bukti Laporan Lampu PJU</p><p className="text-slate-600">Dicetak {new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p></div></div>
      <Link to="/pengguna/riwayat" className="print:hidden inline-flex items-center gap-1 text-sm font-medium text-daun-700 hover:underline"><ArrowLeft size={15} />Kembali ke riwayat</Link>
      <Peringatan>{galat}</Peringatan>
      <div className="kartu p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-2"><p className="font-mono text-lg font-bold text-malam-900">{l.kode}</p><SalinKode kode={l.kode} /></div><div className="flex gap-1.5">{l.urgensi === 'prioritas' && <Urgensi nilai="prioritas" />}<Lencana status={l.status} /></div></div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Jenis kerusakan</dt><dd className="font-medium">{KATEGORI[l.kategori]}</dd></div>
          <div><dt className="text-slate-500">Dilaporkan</dt><dd className="font-medium">{tgl(l.created_at, true)}</dd></div>
          <div><dt className="text-slate-500">Kecamatan</dt><dd className="font-medium">{l.kecamatan}</dd></div>
          <div><dt className="text-slate-500">Kota</dt><dd className="font-medium">{l.kota}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">Lokasi</dt><dd className="font-medium">{l.lokasi_detail}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500">Deskripsi</dt><dd>{l.deskripsi}</dd></div>
        </dl>
        {l.foto && <img src={l.foto} alt="Foto kondisi lampu" className="mt-4 max-h-72 rounded-lg border border-slate-200" />}
        {l.latitude && <div className="mt-4"><Peta lat={Number(l.latitude)} lng={Number(l.longitude)} tinggi={200} /></div>}
      </div>
      {l.catatan_petugas && <div className="rounded-xl bg-daun-50 p-4 text-sm"><p className="font-semibold text-daun-800">Catatan dari Admin</p><p className="mt-1 text-slate-700">{l.catatan_petugas}</p></div>}
      <div className="kartu p-5"><h2 className="mb-4 font-semibold text-malam-900">Perkembangan penanganan</h2><Linimasa riwayat={l.riwayat} /></div>
      <div className="flex flex-wrap gap-3 print:hidden">
        <button onClick={laporLagi} className="btn-daun"><RotateCcw size={15} />Laporkan lagi</button>
        <button onClick={() => window.print()} className="btn-garis"><Printer size={15} />Cetak atau simpan PDF</button>
        {l.status === 'menunggu' && <button onClick={batalkan} className="btn-garis !text-rose-700"><Trash2 size={15} />Batalkan laporan</button>}
      </div>
    </div>
  );
}
