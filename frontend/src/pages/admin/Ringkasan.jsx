import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { Memuat, Peringatan, Lencana, Urgensi } from '../../components/Umum.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

const WARNA = { menunggu: '#d97706', diproses: '#0284c7', selesai: '#059669', ditolak: '#e11d48' };
const GARIS = { menunggu: 'border-amber-500', diproses: 'border-sky-500', selesai: 'border-emerald-500', ditolak: 'border-rose-500' };

// Grafik donat perbandingan status (SVG, tanpa pustaka tambahan).
function Donat({ d }) {
  const R = 44; const K = 2 * Math.PI * R; let geser = 0;
  const jml = Object.keys(STATUS).reduce((a, k) => a + d[k], 0);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 120 120" className="h-40 w-40 shrink-0" role="img" aria-label="Perbandingan status laporan">
        <circle cx="60" cy="60" r={R} fill="none" stroke="#e2e8f0" strokeWidth="16" />
        {jml > 0 && Object.keys(STATUS).map((k) => {
          const panjang = (d[k] / jml) * K; const el = (
            <circle key={k} cx="60" cy="60" r={R} fill="none" stroke={WARNA[k]} strokeWidth="16"
              strokeDasharray={`${panjang} ${K - panjang}`} strokeDashoffset={-geser} transform="rotate(-90 60 60)"><title>{`${STATUS[k].teks}: ${d[k]}`}</title></circle>);
          geser += panjang; return el;
        })}
        <text x="60" y="58" textAnchor="middle" className="fill-slate-900 text-[20px] font-extrabold">{jml}</text>
        <text x="60" y="73" textAnchor="middle" className="fill-slate-500 text-[8px]">laporan</text>
      </svg>
      <ul className="space-y-2 text-sm">
        {Object.keys(STATUS).map((k) => (
          <li key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: WARNA[k] }} />
            <span className="w-36 text-slate-700">{STATUS[k].teks}</span>
            <span className="font-semibold">{d[k]}</span><span className="text-slate-400">({jml ? Math.round((d[k] / jml) * 100) : 0}%)</span></li>
        ))}
      </ul>
    </div>
  );
}

// Grafik garis tren laporan per hari.
function Garis({ tren, hari }) {
  const peta = Object.fromEntries(tren.map((t) => [String(t.tanggal).slice(0, 10), t.jumlah]));
  const titik = Array.from({ length: hari }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (hari - 1 - i)); const k = x.toLocaleDateString('sv-SE'); return { k, n: peta[k] || 0 }; });
  const maks = Math.max(2, ...titik.map((t) => t.n));
  const W = 420, H = 150, L = 28, B = 22, T = 10, R = 8;
  const x = (i) => L + (i / (hari - 1)) * (W - L - R); const y = (n) => T + (1 - n / maks) * (H - T - B);
  const jalur = titik.map((t, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(t.n).toFixed(1)}`).join(' ');
  const area = `${jalur} L${x(hari - 1)},${H - B} L${x(0)},${H - B} Z`;
  const label = (k) => new Date(k + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Tren laporan ${hari} hari terakhir`}>
      {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={y(maks * f)} y2={y(maks * f)} stroke="#e2e8f0" /><text x={L - 5} y={y(maks * f) + 3} textAnchor="end" className="fill-slate-400 text-[8px]">{Math.round(maks * f)}</text></g>)}
      <path d={area} fill="#1f3541" opacity="0.12" />
      <path d={jalur} fill="none" stroke="#1f3541" strokeWidth="2" strokeLinejoin="round" />
      {titik.map((t, i) => <circle key={t.k} cx={x(i)} cy={y(t.n)} r="3" fill="#f6b81a" stroke="#1f3541" strokeWidth="1.2"><title>{`${label(t.k)}: ${t.n} laporan`}</title></circle>)}
      <text x={L} y={H - 6} className="fill-slate-500 text-[8px]">{label(titik[0].k)}</text>
      <text x={W - R} y={H - 6} textAnchor="end" className="fill-slate-500 text-[8px]">{label(titik[hari - 1].k)}</text>
    </svg>
  );
}

export default function Ringkasan() {
  const [d, setD] = useState(null); const [galat, setGalat] = useState(''); const [hari, setHari] = useState(7);
  useEffect(() => { api(`/admin/ringkasan?hari=${hari}`, { role: 'admin' }).then((r) => { setD(r); setGalat(''); }).catch((e) => setGalat(e.message)); }, [hari]);
  if (galat) return <Peringatan>{galat}</Peringatan>;
  if (!d) return <Memuat />;
  const maks = Math.max(1, ...d.perKecamatan.map((k) => k.jumlah));
  const maksK = Math.max(1, ...d.perKategori.map((k) => k.jumlah));

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-malam-900">Ringkasan laporan</h1>
        <p className="text-sm text-slate-600">{d.prioritas_aktif > 0
          ? <Link to="/admin/laporan?urgensi=prioritas" className="font-semibold text-rose-700 hover:underline">{d.prioritas_aktif} laporan prioritas belum selesai</Link>
          : 'Tidak ada laporan prioritas yang tertunda.'}</p></div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Link to="/admin/laporan" className="rounded-lg bg-malam-900 p-4 text-white shadow-sm hover:bg-malam-800">
          <p className="text-3xl font-extrabold text-lampu-400">{d.total}</p><p className="text-sm text-slate-300">Total Laporan</p></Link>
        {Object.entries(STATUS).map(([k, v]) => (
          <Link key={k} to={`/admin/laporan?status=${k}`} className={`rounded-lg border-l-4 bg-white p-4 shadow-sm hover:shadow ${GARIS[k]}`}>
            <p className="text-3xl font-extrabold text-malam-900">{d[k]}</p><p className="text-sm text-slate-600">{v.teks}</p></Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-malam-900">Perbandingan status</h2><Donat d={d} /></section>
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-malam-900">Tren laporan masuk</h2>
            <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-sm">
              {[7, 30].map((h) => <button key={h} onClick={() => setHari(h)} className={`rounded-md px-3 py-1 font-medium ${hari === h ? 'bg-malam-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{h} hari</button>)}</div></div>
          <Garis tren={d.tren} hari={hari} />
        </section>
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-malam-900">Laporan per kecamatan (10 teratas)</h2>
          <ul className="mt-4 space-y-3">
            {d.perKecamatan.map((k) => (
              <li key={k.nama} className="text-sm"><div className="flex justify-between"><span>{k.nama}</span><span className="text-slate-500">{k.jumlah} laporan · {k.aktif} aktif</span></div>
                <div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-malam-600" style={{ width: `${(k.jumlah / maks) * 100}%` }} /></div></li>
            ))}
          </ul>
        </section>
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-malam-900">Kategori kerusakan</h2>
          <ul className="mt-4 space-y-3">
            {d.perKategori.map((k) => (
              <li key={k.kategori} className="text-sm"><div className="flex justify-between"><span>{KATEGORI[k.kategori]}</span><span className="text-slate-500">{k.jumlah}</span></div>
                <div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-lampu-500" style={{ width: `${(k.jumlah / maksK) * 100}%` }} /></div></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-lg bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3"><h2 className="font-semibold text-malam-900">Menunggu verifikasi (prioritas lebih dulu)</h2><Link to="/admin/laporan?status=menunggu" className="text-sm font-medium text-sky-700 hover:underline">Lihat semua</Link></div>
        {d.antrean.length === 0 ? <p className="px-5 py-8 text-center text-sm text-slate-500">Tidak ada laporan yang menunggu verifikasi.</p> : (
          <ul className="divide-y divide-slate-100">{d.antrean.map((l) => (
            <li key={l.id}><Link to="/admin/laporan?status=menunggu" className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-slate-50">
              <div><p className="text-sm font-medium">{l.kecamatan} · {l.lokasi_detail}</p><p className="text-xs text-slate-500">{l.kode} · {KATEGORI[l.kategori]} · {tgl(l.created_at)}</p></div>
              <div className="flex gap-1.5"><Urgensi nilai={l.urgensi} /><Lencana status={l.status} /></div></Link></li>
          ))}</ul>
        )}
      </section>
    </div>
  );
}
