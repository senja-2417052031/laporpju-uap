import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../api.js';
import { Lencana, Linimasa, Peringatan } from '../components/Umum.jsx';
import { KATEGORI, tgl } from '../label.js';

export default function Lacak() {
  const [params] = useSearchParams();
  const [kode, setKode] = useState(params.get('kode') || '');
  const [hasil, setHasil] = useState(null); const [galat, setGalat] = useState(''); const [muat, setMuat] = useState(false);

  const cari = async (e) => {
    e?.preventDefault(); setGalat(''); setHasil(null);
    if (!kode.trim()) return setGalat('Masukkan kode tiket terlebih dahulu.');
    setMuat(true);
    try { setHasil(await api(`/publik/lacak/${encodeURIComponent(kode.trim())}`)); } catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };

  // Kode dari beranda langsung dicari.
  useEffect(() => { if (params.get('kode')) cari(); }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-malam-900">Cek status laporan</h1>
      <p className="mt-1 text-slate-600">Masukkan kode tiket yang Anda terima setelah mengirim laporan, misalnya PJU-20261101-A1B2.</p>
      <form onSubmit={cari} className="mt-6 flex gap-2">
        <input className="input uppercase" value={kode} onChange={(e) => setKode(e.target.value)} placeholder="PJU-YYYYMMDD-XXXX" aria-label="Kode tiket" />
        <button className="btn-daun" disabled={muat}><Search size={16} />Cari</button>
      </form>
      <div className="mt-5"><Peringatan>{galat}</Peringatan></div>
      {hasil && (
        <div className="kartu mt-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-lg font-bold text-malam-900">{hasil.kode}</p><Lencana status={hasil.status} />
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Kecamatan</dt><dd className="font-medium">{hasil.kecamatan}</dd></div>
            <div><dt className="text-slate-500">Jenis kerusakan</dt><dd className="font-medium">{KATEGORI[hasil.kategori]}</dd></div>
            <div className="sm:col-span-2"><dt className="text-slate-500">Lokasi</dt><dd className="font-medium">{hasil.lokasi_detail}</dd></div>
            <div><dt className="text-slate-500">Dilaporkan</dt><dd className="font-medium">{tgl(hasil.created_at)}</dd></div>
          </dl>
          <h2 className="mb-3 mt-6 font-semibold text-malam-900">Perkembangan penanganan</h2>
          <Linimasa riwayat={hasil.riwayat} />
        </div>
      )}
    </div>
  );
}
