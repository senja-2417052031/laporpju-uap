import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { KATEGORI } from '../label.js';
import PetaPublik from '../components/PetaPublik.jsx';

const KET = {
  mati_total: 'Tidak menyala sama sekali pada malam hari.',
  redup: 'Menyala, tetapi cahayanya jauh berkurang.',
  berkedip: 'Menyala dan padam berulang kali.',
  tiang_miring: 'Tiang miring atau berpotensi roboh ke jalan.',
  kabel_terjuntai: 'Kabel menjuntai atau terlihat korslet.',
  panel_rusak: 'Pintu atau box panel lampu rusak dan terbuka.',
};
const BAHAYA = ['tiang_miring', 'kabel_terjuntai'];
const LANGKAH = [
  ['Isi laporan', 'Pilih kecamatan, tulis letak tiang, dan jelaskan kerusakannya. Foto dan titik peta boleh dilampirkan.'],
  ['Simpan kode tiket', 'Setiap laporan mendapat kode unik yang bisa disalin dan dipakai kapan saja untuk memeriksa status.'],
  ['Pantau sampai selesai', 'Admin memverifikasi dan menindaklanjuti. Setiap perubahan status dan catatan muncul di riwayat Anda.'],
];

const kurangGerak = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Angka naik perlahan saat data tampil.
function Angka({ n }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (n == null) return;
    if (kurangGerak()) { setT(n); return; }
    let r; const mulai = performance.now();
    const jalan = (now) => { const p = Math.min(1, (now - mulai) / 1200); setT(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) r = requestAnimationFrame(jalan); };
    r = requestAnimationFrame(jalan); return () => cancelAnimationFrame(r);
  }, [n]);
  return <>{n == null ? '–' : t}</>;
}

function Mobil() {
  return (
    <g>
      <polygon points="56,-6 150,-20 150,6" fill="#f6b81a" opacity=".2" />
      <rect x="0" y="-13" width="56" height="13" rx="4" fill="#2f4d5c" />
      <rect x="12" y="-22" width="28" height="11" rx="4" fill="#3f6275" />
      <circle cx="12" cy="0" r="5.5" fill="#0b1620" stroke="#6b8794" strokeWidth="2" /><circle cx="44" cy="0" r="5.5" fill="#0b1620" stroke="#6b8794" strokeWidth="2" />
      <circle cx="55" cy="-7" r="3" fill="#fff4c2" /><rect x="0" y="-9" width="3" height="4" fill="#ef4444" />
    </g>
  );
}

// Ilustrasi jalan malam yang bergerak. Tahap 0 dan 1: lampu kiri padam dan dilaporkan. Tahap 2: lampu kiri menyala kembali.
function Ilustrasi({ tahap }) {
  const nyala = tahap === 2;
  return (
    <svg viewBox="0 0 520 470" className="block w-full rounded-3xl" role="img" aria-label="Animasi jalan malam hari: lampu yang padam dilaporkan, diproses, lalu menyala kembali">
      <defs>
        <linearGradient id="langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b3a4a" /><stop offset="1" stopColor="#0f1c24" /></linearGradient>
        <radialGradient id="cahaya" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#f6b81a" stopOpacity=".6" /><stop offset="1" stopColor="#f6b81a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="520" height="470" fill="url(#langit)" />
      <g fill="#cbd5dc">{[[60, 50], [150, 95], [240, 40], [420, 70], [480, 140], [350, 30], [30, 120], [300, 85]].map(([x, y], i) => <circle key={i} className="bintang" style={{ animationDelay: `${i * 0.45}s` }} cx={x} cy={y} r={i % 2 ? 1.2 : 1.7} />)}</g>
      <g fill="#0b1620"><rect x="0" y="250" width="70" height="170" /><rect x="60" y="210" width="60" height="210" /><rect x="125" y="270" width="80" height="150" /><rect x="330" y="230" width="70" height="190" /><rect x="395" y="190" width="60" height="230" /><rect x="450" y="260" width="70" height="160" /></g>
      <g fill="#f6b81a">{[[76, 230], [96, 262], [410, 214], [430, 246], [345, 256], [465, 286], [20, 280]].map(([x, y], i) => <rect key={i} className="bintang" style={{ animationDelay: `${i * 0.7}s` }} x={x} y={y} width="8" height="10" />)}</g>
      <rect y="400" width="520" height="70" fill="#0b1620" />
      <line x1="0" y1="438" x2="520" y2="438" stroke="#3b5563" strokeWidth="3" strokeDasharray="26 22" />

      {/* lampu kanan: selalu menyala */}
      <polygon points="318,150 262,150 215,400 365,400" fill="#f6b81a" opacity=".16" />
      <circle className="cahaya-denyut" cx="290" cy="148" r="120" fill="url(#cahaya)" />
      <rect x="334" y="140" width="9" height="262" fill="#4a6676" />
      <path d="M338 146 C338 118 300 114 276 132" fill="none" stroke="#4a6676" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="274" cy="136" rx="26" ry="11" fill="#f6b81a" />

      {/* lampu kiri: padam sampai laporan selesai */}
      <rect x="110" y="150" width="9" height="252" fill="#33505f" />
      <path d="M114 156 C114 128 76 124 52 142" fill="none" stroke="#33505f" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="50" cy="146" rx="26" ry="11" fill="#556f7d" />
      <g style={{ opacity: nyala ? 1 : 0, transition: 'opacity 1s ease' }}>
        <polygon points="76,150 24,150 -30,400 125,400" fill="#f6b81a" opacity=".16" />
        <circle className="cahaya-denyut" cx="50" cy="146" r="115" fill="url(#cahaya)" />
        <ellipse cx="50" cy="146" rx="26" ry="11" fill="#f6b81a" />
      </g>

      {/* mobil lewat dengan lampu depan */}
      <g transform="translate(0 432)"><g className="mobil-kanan"><Mobil /></g></g>
      <g transform="translate(0 466)"><g className="mobil-kiri"><g transform="scale(-1 1)"><Mobil /></g></g></g>

      {/* penanda laporan */}
      <g className={nyala ? '' : 'pin-melonjak'}>
        <path d="M52 52 C70 52 80 66 80 78 C80 96 52 118 52 118 C52 118 24 96 24 78 C24 66 34 52 52 52z" fill={nyala ? '#16a34a' : '#e5484d'} style={{ transition: 'fill .6s' }} />
        {nyala ? <path d="M42 77 L50 85 L63 69" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /> : <circle cx="52" cy="76" r="9" fill="#fff" />}
      </g>
    </svg>
  );
}

const TAHAP = [
  ['Menunggu Verifikasi', 'bg-amber-100 text-amber-800', 'bg-amber-500', 'Laporan diterima.'],
  ['Sedang Diproses', 'bg-sky-100 text-sky-800', 'bg-sky-500', 'Tim lapangan menuju lokasi.'],
  ['Selesai Diperbaiki', 'bg-emerald-100 text-emerald-800', 'bg-emerald-500', 'Lampu sudah menyala kembali.'],
];

export default function Beranda() {
  const nav = useNavigate(); const [s, setS] = useState(null); const [kode, setKode] = useState(''); const [tahap, setTahap] = useState(0);
  useEffect(() => {
    if (kurangGerak()) { setTahap(1); return; }
    const t = setInterval(() => setTahap((x) => (x + 1) % 3), 3600); return () => clearInterval(t);
  }, []);
  useEffect(() => { api('/publik/statistik').then(setS).catch(() => {}); }, []);
  const cek = (e) => { e.preventDefault(); if (kode.trim()) nav(`/lacak?kode=${encodeURIComponent(kode.trim())}`); };

  return (
    <>
      <section className="bg-malam-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 md:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="inline-block rounded-full border border-lampu-600/60 px-4 py-1.5 text-xs font-bold tracking-wide text-lampu-400">20 KECAMATAN · KOTA BANDAR LAMPUNG</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">Jalan gelap? Laporkan <span className="text-lampu-400">lampunya</span>, pantau sampai terang lagi.</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300">Lampu penerangan jalan padam, redup, atau berkedip di dekat rumah Anda? Kirim laporan dalam satu menit, lalu ikuti penanganannya lewat kode tiket.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/pengguna/lapor" className="rounded-xl bg-lampu-400 px-6 py-4 font-extrabold text-malam-900 hover:bg-lampu-500">Laporkan lampu rusak</Link>
              <Link to="/lacak" className="rounded-xl border border-slate-600 px-6 py-4 font-bold hover:bg-white/10">Cek status tiket</Link>
            </div>
            <dl className="mt-10 flex gap-9">
              {[['laporan masuk', s?.total], ['sedang diproses', s?.diproses], ['selesai diperbaiki', s?.selesai]].map(([k, v]) => (
                <div key={k}><dd className="text-3xl font-extrabold"><Angka n={v} /></dd><dt className="text-sm text-slate-400">{k}</dt></div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <Ilustrasi tahap={tahap} />
            <div className="absolute -bottom-5 left-3 w-64 rounded-2xl bg-white p-4 text-malam-900 shadow-2xl sm:-left-6 sm:bottom-9" aria-live="polite">
              <p className="text-xs text-slate-500">Contoh tiket</p>
              <p className="mt-0.5 font-mono text-sm font-bold">PJU-20261207-E2B5</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-slate-600"><span className={`rounded-full px-2.5 py-0.5 font-bold transition-colors ${TAHAP[tahap][1]}`}>{TAHAP[tahap][0]}</span>Kedaton</p>
              <div className="mt-3 flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-700 ${i <= tahap ? TAHAP[tahap][2] : 'bg-slate-200'}`} />)}</div>
              <p className="mt-2 text-xs text-slate-600">{TAHAP[tahap][3]}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="cara" className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold text-malam-900">Melapor semudah tiga langkah</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {LANGKAH.map(([j, t], i) => (
            <div key={j} className="kartu p-7">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-malam-900 font-extrabold text-lampu-400">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold text-malam-900">{j}</h3><p className="mt-1.5 leading-relaxed text-slate-600">{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold text-malam-900">Laporan yang sedang ditangani</h2>
        <p className="mt-1 text-slate-600">Titik laporan yang sedang diproses atau sudah selesai diperbaiki. Data pribadi pelapor tidak ditampilkan.</p>
        <div className="mt-5"><PetaPublik /></div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-extrabold text-malam-900">Kerusakan yang bisa dilaporkan</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(KATEGORI).map(([k, v]) => (
            <div key={k} className={`rounded-xl border border-slate-200 border-l-[5px] bg-white p-5 ${BAHAYA.includes(k) ? 'border-l-red-500' : 'border-l-lampu-400'}`}>
              <p className="font-bold text-malam-900">{v}</p><p className="mt-1 text-slate-600">{KET[k]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-daun-700 px-8 py-10 sm:px-12">
          <div><h2 className="text-2xl font-extrabold text-white sm:text-3xl">Sudah punya kode tiket?</h2><p className="mt-1 text-daun-100">Masukkan kode untuk melihat perkembangan laporan tanpa perlu masuk.</p></div>
          <form onSubmit={cek} className="flex w-full gap-2 sm:w-auto">
            <input value={kode} onChange={(e) => setKode(e.target.value)} placeholder="PJU-20261207-XXXX" aria-label="Kode tiket" className="min-w-0 flex-1 rounded-xl border-0 px-4 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-lampu-400 sm:w-72" />
            <button className="rounded-xl bg-lampu-400 px-6 py-4 font-extrabold text-malam-900 hover:bg-lampu-500">Cek status</button>
          </form>
        </div>
      </section>
    </>
  );
}
