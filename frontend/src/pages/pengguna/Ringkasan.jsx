import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { useSesi } from '../../sesi.jsx';
import { Kosong, Lencana, Memuat, Peringatan } from '../../components/Umum.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

export default function Ringkasan() {
  const { sesi } = useSesi(); const [d, setD] = useState(null); const [galat, setGalat] = useState('');
  useEffect(() => { api('/pengguna/ringkasan', { role: 'pengguna' }).then(setD).catch((e) => setGalat(e.message)); }, []);
  if (galat) return <Peringatan>{galat}</Peringatan>;
  if (!d) return <Memuat />;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-malam-900">Selamat datang, {sesi.pengguna.nama.split(' ')[0]}</h1>
          <p className="text-slate-600">Anda telah mengirim {d.total} laporan.</p></div>
        <Link to="/pengguna/lapor" className="btn-lampu">Buat laporan baru</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.keys(STATUS).map((k) => (
          <Link key={k} to={`/pengguna/riwayat?status=${k}`} className="kartu p-4 hover:border-daun-600">
            <p className="text-3xl font-extrabold text-malam-900">{d[k]}</p><p className="text-sm text-slate-600">{STATUS[k].teks}</p>
          </Link>
        ))}
      </div>
      <section className="kartu">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="font-semibold text-malam-900">Laporan terbaru</h2><Link to="/pengguna/riwayat" className="text-sm font-medium text-daun-700 hover:underline">Lihat semua</Link>
        </div>
        {d.terbaru.length === 0 ? <Kosong judul="Anda belum membuat laporan" isi="Laporkan lampu jalan yang padam di sekitar Anda agar segera ditangani." aksi={<Link to="/pengguna/lapor" className="btn-daun">Buat laporan pertama</Link>} /> : (
          <ul className="divide-y divide-slate-100">
            {d.terbaru.map((l) => (
              <li key={l.id}><Link to={`/pengguna/riwayat/${l.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-slate-50">
                <div><p className="font-medium text-malam-900">{KATEGORI[l.kategori]} · {l.kecamatan}</p><p className="text-sm text-slate-500">{l.kode} · {tgl(l.created_at)}</p></div>
                <Lencana status={l.status} />
              </Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
