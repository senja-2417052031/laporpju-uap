import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { KATEGORI, STATUS } from '../label.js';
import PetaPublik from '../components/PetaPublik.jsx';

const LANGKAH = [
  ['Laporkan', 'Pilih kecamatan, tulis letak tiang, dan tandai titiknya di peta.'],
  ['Dapatkan kode tiket', 'Salin kodenya, lalu cek status kapan saja tanpa perlu masuk.'],
  ['Ikuti penanganan', 'Setiap perubahan status dan catatan Admin tercatat di riwayat.'],
];
const BAHAYA = ['tiang_miring', 'kabel_terjuntai'];

// Beranda alternatif (Opsi 2): terang, dengan peta sebagai pusat perhatian.
export default function BerandaPeta() {
  const nav = useNavigate(); const [s, setS] = useState(null); const [peta, setPeta] = useState([]); const [kode, setKode] = useState('');
  useEffect(() => { api('/publik/statistik').then(setS).catch(() => {}); api('/publik/peta').then(setPeta).catch(() => {}); }, []);
  const cek = (e) => { e.preventDefault(); if (kode.trim()) nav(`/lacak?kode=${encodeURIComponent(kode.trim())}`); };

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-6xl px-4 pt-14 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-daun-50 px-4 py-1.5 text-sm font-bold text-daun-700"><span className="h-2 w-2 rounded-full bg-green-600" />Pantau lampu jalan di 20 kecamatan Bandar Lampung</span>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-malam-900 sm:text-6xl">Satu laporan, satu lampu kembali menyala.</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">Laporkan lampu jalan yang padam, redup, atau berkedip. Lihat titiknya di peta dan ikuti penanganannya sampai selesai.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/pengguna/lapor" className="rounded-full bg-daun-700 px-7 py-4 font-extrabold text-white hover:bg-daun-800">Laporkan lampu rusak</Link>
          <Link to="/lacak" className="rounded-full border border-daun-100 px-7 py-4 font-bold text-daun-700 hover:bg-daun-50">Cek status tiket</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="grid gap-5 rounded-3xl bg-slate-100 p-4 lg:grid-cols-[1.9fr_1fr]">
          <PetaPublik />
          <div className="flex flex-col gap-3">
            <p className="px-1 pt-1 font-extrabold text-malam-900">Sedang ditangani</p>
            {peta.length === 0 ? <p className="rounded-2xl bg-white p-4 text-sm text-slate-600">Belum ada laporan yang sedang diproses atau selesai.</p>
              : peta.slice(0, 4).map((l, i) => (
                <div key={i} className="rounded-2xl bg-white px-4 py-3">
                  <p className="text-sm font-bold">{KATEGORI[l.kategori]}</p><p className="mb-2 text-xs text-slate-500">{l.kecamatan}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${l.status === 'selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'}`}>{STATUS[l.status].teks}</span>
                </div>
              ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <dl className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
          {[['laporan masuk', s?.total], ['sedang diproses', s?.diproses], ['selesai diperbaiki', s?.selesai], ['kecamatan terlapor', s?.kecamatan]].map(([k, v]) => (
            <div key={k}><dd className="text-4xl font-extrabold text-daun-700">{v ?? '–'}</dd><dt className="text-slate-600">{k}</dt></div>
          ))}
        </dl>
      </section>

      <section id="cara" className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="text-center text-3xl font-extrabold text-malam-900">Tiga langkah sampai lampu menyala</h2>
        <div className="relative mt-10 grid gap-8 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-daun-100 md:block" />
          {LANGKAH.map(([j, t], i) => (
            <div key={j} className="relative px-4 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-daun-700 text-xl font-extrabold text-white ring-8 ring-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{j}</h3><p className="mt-1 text-slate-600">{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-malam-900">Jenis kerusakan yang bisa dilaporkan</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {Object.entries(KATEGORI).map(([k, v]) => <span key={k} className={`rounded-full px-5 py-2.5 font-semibold ${BAHAYA.includes(k) ? 'bg-red-100 text-red-800' : 'bg-slate-100'}`}>{v}</span>)}
        </div>
        <form onSubmit={cek} className="mx-auto mt-12 flex max-w-lg gap-2">
          <input value={kode} onChange={(e) => setKode(e.target.value)} placeholder="Sudah punya kode tiket? PJU-20261207-XXXX" aria-label="Kode tiket" className="input !rounded-full !px-5 !py-3.5" />
          <button className="rounded-full bg-lampu-400 px-6 font-extrabold text-malam-900 hover:bg-lampu-500">Cek</button>
        </form>
      </section>
    </div>
  );
}
