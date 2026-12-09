import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, Server, Globe, RefreshCw, ArrowRight, X, ChevronRight, ImageOff, Users, FileText, History, Images, HardDrive } from 'lucide-react';
import { api } from '../../api.js';
import { Memuat, Peringatan, Lencana, Urgensi } from '../../components/Umum.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

const durasi = (d) => { const j = Math.floor(d / 3600), m = Math.floor((d % 3600) / 60); return j ? `${j} jam ${m} menit` : m ? `${m} menit ${d % 60} detik` : `${d} detik`; };
const ukuran = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
const Titik = ({ ok }) => <span className={`inline-block h-2.5 w-2.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-red-500'}`} />;

function Kotak({ ikon: Ikon, judul, sub, ok, baris }) {
  return (
    <section className="flex flex-col rounded-xl bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-malam-900 text-lampu-400"><Ikon size={20} /></span>
          <div><h2 className="font-semibold text-malam-900">{judul}</h2><p className="text-xs text-slate-500">{sub}</p></div></div>
        <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}><Titik ok={ok} />{ok ? 'Normal' : 'Bermasalah'}</span>
      </div>
      <dl className="mt-4 space-y-2 text-sm">{baris.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="shrink-0 text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
    </section>
  );
}

// Kartu angka yang bisa diklik untuk membuka rincian.
function Metrik({ ikon: Ikon, nilai, label, petunjuk, onClick }) {
  return (
    <button onClick={onClick} className="group flex items-start justify-between gap-3 rounded-xl bg-white p-4 text-left shadow-sm transition hover:shadow-md hover:ring-2 hover:ring-lampu-400/60 focus-visible:ring-2 focus-visible:ring-lampu-500">
      <span><span className="block text-2xl font-extrabold text-malam-900">{nilai}</span><span className="block text-sm text-slate-600">{label}</span>
        <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-sky-700">{petunjuk}<ChevronRight size={13} className="transition group-hover:translate-x-0.5" /></span></span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><Ikon size={18} /></span>
    </button>
  );
}

function Gambar({ foto }) {
  const [gagal, setGagal] = useState(false);
  return gagal
    ? <div className="grid h-32 place-items-center rounded-lg bg-slate-100 px-2 text-center text-xs text-slate-500"><span><ImageOff size={20} className="mx-auto mb-1" />File tidak dapat dimuat</span></div>
    : <img src={foto.url} alt={`Foto ${foto.nama}`} loading="lazy" onError={() => setGagal(true)} className="h-32 w-full rounded-lg object-cover" />;
}

const JUDUL = { akun: 'Akun terdaftar', laporan: 'Laporan tersimpan', riwayat: 'Catatan riwayat status', foto: 'Foto di volume uploads_data' };

// Panel rincian dari kiri kanan layar: data diambil langsung dari database atau folder uploads.
function Rincian({ jenis, tutup }) {
  const [d, setD] = useState(null); const [galat, setGalat] = useState(''); const [ulang, setUlang] = useState(0);
  useEffect(() => { setD(null); setGalat(''); api(`/admin/sistem/${jenis}`, { role: 'admin' }).then(setD).catch((e) => setGalat(e.message)); }, [jenis, ulang]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && tutup(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const Baris = ({ children }) => <li className="rounded-lg border border-slate-200 bg-white p-3 text-sm">{children}</li>;
  const Ringkas = ({ daftar, kunci, teks }) => <div className="flex flex-wrap gap-2">{daftar.map((r) => <span key={r[kunci]} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-slate-200"><b>{r.jumlah}</b> {teks(r[kunci])}</span>)}</div>;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50" onClick={tutup}>
      <aside role="dialog" aria-label={JUDUL[jenis]} className="h-full w-full max-w-xl overflow-y-auto bg-slate-100 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between bg-malam-900 px-5 py-3 text-white"><h2 className="font-bold">{JUDUL[jenis]}</h2>
          <button onClick={tutup} aria-label="Tutup" className="rounded p-1 hover:bg-white/10"><X size={20} /></button></div>
        <div className="space-y-4 p-5">
          {galat && <><Peringatan>{galat}</Peringatan><button onClick={() => setUlang((n) => n + 1)} className="btn-garis">Coba lagi</button></>}
          {!d && !galat && <Memuat />}

          {d && jenis === 'akun' && (<>
            <Ringkas daftar={d.perPeran} kunci="peran" teks={(k) => (k === 'admin' ? 'Admin' : 'Pengguna')} />
            <p className="text-xs font-semibold text-slate-500">10 AKUN TERBARU</p>
            <ul className="space-y-2">{d.terbaru.map((u) => <Baris key={u.id}><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="truncate font-semibold text-malam-900">{u.nama}</p><p className="truncate text-xs text-slate-500">{u.email}</p></div>
              <div className="text-right"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${u.peran === 'admin' ? 'bg-malam-900 text-lampu-400' : 'bg-slate-100 text-slate-700'}`}>{u.peran === 'admin' ? 'Admin' : 'Pengguna'}</span><p className="mt-1 text-xs text-slate-500">{tgl(u.created_at)}</p></div></div></Baris>)}</ul></>)}

          {d && jenis === 'laporan' && (<>
            <Ringkas daftar={d.perStatus} kunci="status" teks={(k) => STATUS[k].teks} />
            <Ringkas daftar={d.perUrgensi} kunci="urgensi" teks={(k) => (k === 'prioritas' ? 'Prioritas' : 'Normal')} />
            <p className="text-xs font-semibold text-slate-500">8 LAPORAN TERBARU</p>
            <ul className="space-y-2">{d.terbaru.map((l) => <Baris key={l.id}><Link to={`/admin/laporan?q=${l.kode}`} onClick={tutup} className="block hover:opacity-80">
              <div className="flex items-center justify-between gap-2"><span className="font-mono text-xs font-bold">{l.kode}</span><div className="flex gap-1.5">{l.urgensi === 'prioritas' && <Urgensi nilai="prioritas" />}<Lencana status={l.status} /></div></div>
              <p className="mt-1 font-medium">{KATEGORI[l.kategori]} · {l.kecamatan}</p><p className="text-xs text-slate-500">{tgl(l.created_at)}</p></Link></Baris>)}</ul>
            <Link to="/admin/laporan" onClick={tutup} className="btn-daun w-full">Buka Laporan Masuk</Link></>)}

          {d && jenis === 'riwayat' && (<>
            <Ringkas daftar={d.perStatus} kunci="status" teks={(k) => `menjadi ${STATUS[k].teks}`} />
            <p className="text-xs font-semibold text-slate-500">10 PERUBAHAN TERAKHIR</p>
            <ul className="space-y-2">{d.terbaru.map((r) => <Baris key={r.id}><Link to={`/admin/laporan?q=${r.kode}`} onClick={tutup} className="block hover:opacity-80">
              <div className="flex flex-wrap items-center gap-1.5"><span className="font-mono text-xs font-bold">{r.kode}</span>{r.status_lama && <><Lencana status={r.status_lama} /><span className="text-xs text-slate-400">menjadi</span></>}<Lencana status={r.status} /></div>
              {r.catatan && <p className="mt-1 text-slate-700">{r.catatan}</p>}<p className="mt-1 text-xs text-slate-500">{r.admin ? `Admin ${r.admin}` : 'Dicatat otomatis oleh sistem'} · {tgl(r.created_at, true)}</p></Link></Baris>)}</ul></>)}

          {d && jenis === 'foto' && (<>
            <p className="text-sm text-slate-600"><b>{d.jumlah}</b> file · {ukuran(d.ukuranKB)}{d.tanpaLaporan > 0 && <> · <span className="font-semibold text-amber-700">{d.tanpaLaporan} file tidak terhubung ke laporan</span></>}</p>
            {d.galatFolder && <Peringatan>{d.galatFolder}</Peringatan>}
            {d.hilang.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900"><p className="font-semibold">{d.hilang.length} laporan mencatat foto yang filenya tidak ditemukan:</p>
                <ul className="mt-1 list-disc pl-5">{d.hilang.map((h) => <li key={h.id}><Link to={`/admin/laporan?q=${h.kode}`} onClick={tutup} className="font-mono underline">{h.kode}</Link></li>)}</ul></div>)}
            {d.berkas.length === 0 && !d.galatFolder ? <p className="rounded-lg bg-white p-8 text-center text-sm text-slate-600">Belum ada foto yang tersimpan. Foto muncul di sini setelah Pengguna melampirkannya pada laporan.</p> : (
              <ul className="grid gap-3 sm:grid-cols-2">{d.berkas.map((f) => (
                <li key={f.nama} className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                  <a href={f.url} target="_blank" rel="noreferrer"><Gambar foto={f} /></a>
                  <p className="mt-2 truncate font-mono text-[11px] text-slate-700" title={f.nama}>{f.nama}</p>
                  <p className="text-slate-500">{ukuran(f.ukuranKB)} · {tgl(f.diunggah, true)}</p>
                  {f.laporan ? <Link to={`/admin/laporan?q=${f.laporan.kode}`} onClick={tutup} className="mt-1 inline-block font-semibold text-sky-700 hover:underline">Laporan {f.laporan.kode}</Link>
                    : <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">Tidak terhubung ke laporan</span>}
                </li>))}</ul>)}</>)}
        </div>
      </aside>
    </div>
  );
}

export default function StatusSistem() {
  const [d, setD] = useState(null); const [galat, setGalat] = useState(''); const [sync, setSync] = useState(null); const [buka, setBuka] = useState(null);
  const muat = () => api('/admin/sistem', { role: 'admin' }).then((r) => { setD(r); setGalat(''); setSync(new Date()); }).catch((e) => setGalat(e.message));
  useEffect(() => { muat(); const t = setInterval(muat, 10000); return () => clearInterval(t); }, []);
  if (!d) return galat ? <Peringatan>{galat}</Peringatan> : <Memuat />;
  const { backend: b, database: db, foto } = d;
  const alur = [
    ['Browser', window.location.host, true],
    ['frontend (Nginx)', 'port 80', true],
    ['backend (Node.js)', `port ${b.port}`, b.ok],
    ['db (MySQL)', 'port 3306', db.ok],
  ];
  // Label tiap panah: dari Browser ke frontend, frontend ke backend, backend ke db.
  const labelPanah = ['HTTP', '/api dan /uploads', 'kueri SQL'];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-malam-900">Status sistem</h1>
          <p className="text-sm text-slate-600">Kondisi tiga container yang menjalankan LaporPJU, diperbarui otomatis setiap 10 detik.</p></div>
        <button onClick={muat} className="btn-garis"><RefreshCw size={15} />Muat ulang{sync && <span className="text-xs text-slate-400">{sync.toLocaleTimeString('id-ID')}</span>}</button>
      </div>
      {galat && <Peringatan>{galat}</Peringatan>}

      <section aria-label="Alur permintaan" className="rounded-xl bg-white p-5 shadow-sm">
        <p className="mb-4 text-xs font-semibold tracking-wide text-slate-500">ALUR SATU PERMINTAAN</p>
        <div className="flex flex-wrap items-start justify-center gap-y-4">
          {alur.map(([n, p, ok], i) => (
            <div key={n} className="flex items-start">
              <div className={`min-w-[150px] rounded-lg border-2 px-4 py-2.5 text-center ${ok ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'}`}><p className="text-sm font-semibold text-malam-900">{n}</p><p className="text-xs text-slate-600">{p}</p></div>
              {i < alur.length - 1 && <div className="flex w-28 flex-col items-center px-1 pt-2"><ArrowRight size={18} className="text-slate-400" /><span className="mt-0.5 text-center text-[11px] leading-tight text-slate-500">{labelPanah[i]}</span></div>}
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Kotak ikon={Globe} judul="frontend" sub="Nginx menyajikan React" ok baris={[['Status', 'Aktif, halaman ini terbuka'], ['Alamat akses', window.location.host], ['Port container', '80'], ['Meneruskan', '/api dan /uploads']]} />
        <Kotak ikon={Server} judul="backend" sub="Node.js + Express" ok={b.ok} baris={[['Status', 'Aktif'], ['Port', String(b.port)], ['Versi Node', b.node], ['Aktif selama', durasi(b.uptimeDetik)], ['ID container', b.hostname]]} />
        <Kotak ikon={Database} judul="db" sub="MySQL 8.0" ok={db.ok} baris={db.ok
          ? [['Status', 'Terhubung'], ['Versi MySQL', db.versi], ['Waktu respons', `${db.latensi} ms`], ['Host (nama service)', db.host], ['Nama database', db.nama]]
          : [['Status', 'Tidak terhubung'], ['Galat', db.galat]]} />
      </div>

      {db.ok && (
        <section aria-label="Data tersimpan">
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500">DATA TERSIMPAN · KLIK UNTUK MELIHAT RINCIAN</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metrik ikon={Users} nilai={db.jumlah.users} label="Akun" petunjuk="Lihat akun" onClick={() => setBuka('akun')} />
            <Metrik ikon={FileText} nilai={db.jumlah.laporan} label="Laporan" petunjuk="Lihat laporan" onClick={() => setBuka('laporan')} />
            <Metrik ikon={History} nilai={db.jumlah.riwayat} label="Catatan riwayat status" petunjuk="Lihat riwayat" onClick={() => setBuka('riwayat')} />
            <Metrik ikon={Images} nilai={foto.jumlah} label={`Foto tersimpan (${ukuran(foto.ukuranKB)})`} petunjuk="Buka galeri foto" onClick={() => setBuka('foto')} />
          </div>
        </section>
      )}

      <section aria-label="Penyimpanan permanen" className="rounded-xl bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2"><HardDrive size={18} className="text-slate-600" /><h2 className="font-semibold text-malam-900">Penyimpanan permanen</h2></div>
        <p className="mt-1 text-sm text-slate-600">Dua volume Docker menjaga data tetap ada setelah container dihentikan atau dijalankan ulang.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4"><p className="font-mono text-sm font-bold">db_data</p><p className="text-sm text-slate-600">Isi database MySQL</p>
            <p className="mt-2 text-sm">{db.ok ? `${db.jumlah.users + db.jumlah.laporan + db.jumlah.riwayat} baris di 3 tabel` : 'Tidak dapat dibaca'}</p></div>
          <button onClick={() => setBuka('foto')} className="rounded-lg border border-slate-200 p-4 text-left hover:border-lampu-500"><p className="font-mono text-sm font-bold">uploads_data</p><p className="text-sm text-slate-600">Foto bukti laporan</p>
            <p className="mt-2 text-sm">{foto.jumlah} file · {ukuran(foto.ukuranKB)} <span className="font-semibold text-sky-700">· Lihat galeri</span></p></button>
        </div>
      </section>

      {buka && <Rincian jenis={buka} tutup={() => setBuka(null)} />}
    </div>
  );
}
