import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../../api.js';
import { Kosong, Lencana, Memuat, Peringatan } from '../../components/Umum.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

export default function Riwayat() {
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || ''); const [q, setQ] = useState('');
  const [data, setData] = useState(null); const [galat, setGalat] = useState('');
  useEffect(() => {
    const t = setTimeout(() => {
      const s = new URLSearchParams(); if (status) s.set('status', status); if (q) s.set('q', q);
      api(`/warga/laporan?${s}`, { role: 'warga' }).then(setData).catch((e) => setGalat(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [status, q]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-malam-900">Riwayat laporan</h1>
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-9" placeholder="Cari kode, lokasi, atau deskripsi" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setParams(e.target.value ? { status: e.target.value } : {}); }} aria-label="Filter status">
          <option value="">Semua status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.teks}</option>)}
        </select>
      </div>
      <Peringatan>{galat}</Peringatan>
      {!data ? <Memuat /> : data.length === 0 ? <div className="kartu"><Kosong judul="Tidak ada laporan yang sesuai" isi="Ubah kata kunci atau pilihan status, atau buat laporan baru." aksi={<Link to="/warga/lapor" className="btn-daun">Buat laporan</Link>} /></div> : (
        <ul className="space-y-3">
          {data.map((l) => (
            <li key={l.id}><Link to={`/warga/riwayat/${l.id}`} className="kartu flex items-start gap-4 p-4 hover:border-daun-600">
              {l.foto ? <img src={`/uploads/${l.foto}`} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-malam-900">{KATEGORI[l.kategori]}</p><Lencana status={l.status} /></div>
                <p className="truncate text-sm text-slate-600">{l.kecamatan} · {l.lokasi_detail}</p>
                <p className="text-xs text-slate-500">{l.kode} · {tgl(l.created_at)}</p>
              </div>
            </Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
