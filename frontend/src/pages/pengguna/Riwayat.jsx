import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../../api.js';
import { Kosong, Lencana, Memuat, Peringatan, Urgensi } from '../../components/Umum.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

export default function Riwayat() {
  const [params] = useSearchParams();
  const [f, setF] = useState({ q: '', status: params.get('status') || '', kecamatan: '' });
  const [kec, setKec] = useState([]); const [data, setData] = useState(null); const [galat, setGalat] = useState('');
  useEffect(() => { api('/publik/wilayah').then((w) => setKec(w.kecamatan)).catch(() => {}); }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const s = new URLSearchParams(); Object.entries(f).forEach(([k, v]) => v && s.set(k, v));
      api(`/pengguna/laporan?${s}`, { role: 'pengguna' }).then((r) => { setData(r); setGalat(''); }).catch((e) => setGalat(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [f]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-malam-900">Riwayat laporan</h1>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative"><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-9" placeholder="Cari kode tiket, lokasi, atau deskripsi" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></div>
        <select className="input sm:!w-auto" value={f.kecamatan} onChange={(e) => setF({ ...f, kecamatan: e.target.value })} aria-label="Filter kecamatan"><option value="">Semua kecamatan</option>{kec.map((k) => <option key={k}>{k}</option>)}</select>
        <select className="input sm:!w-auto" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })} aria-label="Filter status"><option value="">Semua status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.teks}</option>)}</select>
      </div>
      <Peringatan>{galat}</Peringatan>
      {!data ? <Memuat /> : data.length === 0 ? <div className="kartu"><Kosong judul="Tidak ada laporan yang sesuai" isi="Ubah kata kunci atau filter, atau buat laporan baru." aksi={<Link to="/pengguna/lapor" className="btn-daun">Buat laporan</Link>} /></div> : (
        <ul className="space-y-3">
          {data.map((l) => (
            <li key={l.id}><Link to={`/pengguna/riwayat/${l.id}`} className="kartu flex items-start gap-4 p-4 hover:border-daun-600">
              {l.foto ? <img src={l.foto} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-malam-900">{KATEGORI[l.kategori]}</p><div className="flex gap-1.5">{l.urgensi === 'prioritas' && <Urgensi nilai="prioritas" />}<Lencana status={l.status} /></div></div>
                <p className="truncate text-sm text-slate-600">{l.kecamatan} · {l.lokasi_detail}</p>
                <p className="text-xs text-slate-500"><span className="font-mono">{l.kode}</span> · {tgl(l.created_at)}</p>
              </div>
            </Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
