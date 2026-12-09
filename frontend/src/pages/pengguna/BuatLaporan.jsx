import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Crosshair, ImagePlus, X, CheckCircle2, Info } from 'lucide-react';
import { api } from '../../api.js';
import { useSesi } from '../../sesi.jsx';
import { Medan, Peringatan, SalinKode } from '../../components/Umum.jsx';
import Peta from '../../components/Peta.jsx';
import { KATEGORI } from '../../label.js';

const AWAL = { kota: 'Kota Bandar Lampung', kecamatan: '', kelurahan: '', alamat_detail: '', kategori: '', urgensi: 'normal', deskripsi: '', latitude: null, longitude: null };

// Memecah teks "Kel. Kedaton — Jl. Teuku Umar, ..." kembali menjadi kelurahan dan alamat.
function pecahLokasi(teks = '') {
  const [kel, ...sisa] = teks.split(' — ');
  return { kelurahan: kel.replace(/^Kel\.\s*/i, '').trim(), alamat_detail: sisa.join(' — ').trim() };
}
const bacaDraf = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };

export default function BuatLaporan() {
  const { sesi } = useSesi(); const lok = useLocation();
  const kunciDraf = `lpju_draf_${sesi.pengguna.id}`;
  const salin = lok.state?.salin;

  // Nilai awal: salinan dari laporan lama, atau draf tersimpan, atau form kosong.
  const [info, setInfo] = useState('');
  const [f, setF] = useState(() => {
    if (salin) return { ...AWAL, kota: salin.kota, kecamatan: salin.kecamatan, ...pecahLokasi(salin.lokasi_detail), kategori: salin.kategori, urgensi: salin.urgensi,
      deskripsi: salin.deskripsi, latitude: salin.latitude ? Number(salin.latitude) : null, longitude: salin.longitude ? Number(salin.longitude) : null };
    const d = bacaDraf(kunciDraf); return d ? { ...AWAL, ...d } : AWAL;
  });
  useEffect(() => {
    if (salin) setInfo(`Data disalin dari tiket ${salin.kode}. Periksa kembali, lalu kirim. Foto perlu dilampirkan ulang.`);
    else if (bacaDraf(kunciDraf)) setInfo('Draf laporan Anda yang belum terkirim dipulihkan.');
  }, []);

  const [wil, setWil] = useState({ kota: ['Kota Bandar Lampung'], kecamatan: [] }); const [foto, setFoto] = useState(null);
  const [galat, setGalat] = useState(''); const [muat, setMuat] = useState(false); const [sukses, setSukses] = useState(null); const [infoGps, setInfoGps] = useState('');
  useEffect(() => { api('/publik/wilayah').then(setWil).catch((e) => setGalat(e.message)); }, []);

  // Simpan draf otomatis selama form belum terkirim.
  useEffect(() => {
    if (sukses) return;
    const kosong = JSON.stringify(f) === JSON.stringify(AWAL);
    try { kosong ? localStorage.removeItem(kunciDraf) : localStorage.setItem(kunciDraf, JSON.stringify(f)); } catch { /* penyimpanan tidak tersedia */ }
  }, [f, sukses]);
  const hapusDraf = () => { try { localStorage.removeItem(kunciDraf); } catch {} setF(AWAL); setFoto(null); setInfo(''); };

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pilihFoto = (e) => {
    const b = e.target.files[0]; if (!b) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(b.type)) { setGalat('Foto harus berformat JPG, PNG, atau WEBP.'); return; }
    if (b.size > 3 * 1024 * 1024) { setGalat('Ukuran foto maksimal 3 MB.'); return; }
    setGalat(''); setFoto({ berkas: b, url: URL.createObjectURL(b) });
  };
  const lokasiSaya = () => {
    if (!navigator.geolocation) return setInfoGps('Peramban Anda tidak mendukung penentuan lokasi.');
    setInfoGps('Mencari lokasi…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((x) => ({ ...x, latitude: Number(p.coords.latitude.toFixed(7)), longitude: Number(p.coords.longitude.toFixed(7)) })); setInfoGps(''); },
      () => setInfoGps('Lokasi tidak dapat diambil. Klik langsung pada peta untuk menandai titik.'));
  };
  const kirim = async (e) => {
    e.preventDefault(); setGalat('');
    if (!f.kecamatan) return setGalat('Pilih kecamatan lokasi lampu.');
    if (!f.kategori) return setGalat('Pilih kategori kerusakan.');
    const form = new FormData();
    Object.entries(f).forEach(([k, v]) => { if (v !== null && v !== '') form.append(k, v); });
    if (foto) form.append('foto', foto.berkas);
    setMuat(true);
    try { const r = await api('/pengguna/laporan', { method: 'POST', form, role: 'pengguna' }); try { localStorage.removeItem(kunciDraf); } catch {} setSukses(r); window.scrollTo(0, 0); }
    catch (er) { setGalat(er.message); } finally { setMuat(false); }
  };

  if (sukses) return (
    <div className="kartu mx-auto max-w-lg p-8 text-center">
      <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
      <h1 className="mt-3 text-xl font-bold text-malam-900">Laporan berhasil dikirim</h1>
      <p className="mt-1 text-slate-600">Simpan kode tiket berikut untuk memantau penanganannya.</p>
      <p className="mt-4 rounded-lg bg-lampu-50 py-3 font-mono text-2xl font-bold tracking-wide text-malam-900">{sukses.kode}</p>
      <div className="mt-3"><SalinKode kode={sukses.kode} /></div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to={`/pengguna/riwayat/${sukses.id}`} className="btn-daun">Lihat laporan</Link>
        <button className="btn-garis" onClick={() => { setSukses(null); setF(AWAL); setFoto(null); setInfo(''); }}>Buat laporan lain</button>
      </div>
    </div>
  );

  return (
    <form onSubmit={kirim} className="mx-auto max-w-3xl space-y-6">
      <div><h1 className="text-2xl font-bold text-malam-900">Buat laporan lampu PJU</h1><p className="text-slate-600">Semakin jelas letaknya, semakin cepat tim lapangan menemukan tiangnya.</p></div>
      {info && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-sky-50 px-3 py-2.5 text-sm text-sky-900">
          <span className="flex items-start gap-2"><Info size={18} className="mt-0.5 shrink-0" />{info}</span>
          <button type="button" onClick={hapusDraf} className="font-semibold underline">Kosongkan form</button>
        </div>
      )}
      <Peringatan>{galat}</Peringatan>

      <fieldset className="kartu space-y-4 p-5">
        <legend className="px-1 text-sm font-semibold text-malam-900">Lokasi lampu</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Medan label="Kota"><select className="input" value={f.kota} onChange={set('kota')}>{wil.kota.map((k) => <option key={k}>{k}</option>)}</select></Medan>
          <Medan label="Kecamatan"><select required className="input" value={f.kecamatan} onChange={set('kecamatan')}><option value="">Pilih kecamatan</option>{wil.kecamatan.map((k) => <option key={k}>{k}</option>)}</select></Medan>
        </div>
        <Medan label="Kelurahan"><input required minLength={3} maxLength={80} className="input" placeholder="Contoh: Kedaton" value={f.kelurahan} onChange={set('kelurahan')} /></Medan>
        <Medan label="Alamat dan patokan tiang" bantu="Tulis nama jalan dan ciri tempat terdekat, misalnya depan ruko, seberang apotek, atau dekat halte."><input required minLength={5} maxLength={150} className="input" placeholder="Contoh: Jl. Teuku Umar, depan ruko nomor 112" value={f.alamat_detail} onChange={set('alamat_detail')} /></Medan>
        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="label !mb-0">Titik di peta (opsional)</span>
            <div className="flex gap-2">
              <button type="button" className="btn-garis !px-3 !py-1.5" onClick={lokasiSaya}><Crosshair size={15} />Gunakan lokasi saya</button>
              {f.latitude && <button type="button" className="btn-garis !px-3 !py-1.5" onClick={() => setF({ ...f, latitude: null, longitude: null })}>Hapus titik</button>}
            </div>
          </div>
          <Peta lat={f.latitude} lng={f.longitude} onPilih={(la, lo) => setF((x) => ({ ...x, latitude: la, longitude: lo }))} />
          <p className="mt-1 text-xs text-slate-500">{infoGps || (f.latitude ? `Titik dipilih: ${f.latitude}, ${f.longitude}` : 'Klik pada peta untuk menandai posisi tiang.')}</p>
        </div>
      </fieldset>

      <fieldset className="kartu space-y-4 p-5">
        <legend className="px-1 text-sm font-semibold text-malam-900">Kondisi lampu</legend>
        <Medan label="Kategori kerusakan"><select required className="input" value={f.kategori} onChange={set('kategori')}><option value="">Pilih kategori</option>{Object.entries(KATEGORI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Medan>
        <div>
          <span className="label">Tingkat urgensi</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {[['normal', 'Normal', 'Lampu bermasalah, tetapi tidak langsung membahayakan.'], ['prioritas', 'Prioritas', 'Rawan kecelakaan atau berbahaya bagi pengguna jalan.']].map(([k, j, t]) => (
              <label key={k} className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${f.urgensi === k ? (k === 'prioritas' ? 'border-red-500 bg-red-50' : 'border-daun-600 bg-daun-50') : 'border-slate-300'}`}>
                <input type="radio" name="urgensi" className="mt-1 accent-[#1d6b62]" checked={f.urgensi === k} onChange={() => setF({ ...f, urgensi: k })} />
                <span><span className="font-semibold">{j}</span><br /><span className="text-slate-600">{t}</span></span>
              </label>
            ))}
          </div>
        </div>
        <Medan label="Deskripsi kondisi" bantu="Sejak kapan terjadi dan seberapa mengganggu."><textarea required minLength={10} maxLength={1000} rows={4} className="input" value={f.deskripsi} onChange={set('deskripsi')} /></Medan>
        <div>
          <span className="label">Foto bukti lapangan (opsional)</span>
          {foto ? (
            <div className="relative inline-block"><img src={foto.url} alt="Pratinjau foto" className="max-h-48 rounded-lg border border-slate-300" />
              <button type="button" aria-label="Hapus foto" onClick={() => setFoto(null)} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-malam-900 text-white"><X size={14} /></button></div>
          ) : (
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-5 text-sm text-slate-600 hover:border-daun-600"><ImagePlus size={20} />Pilih foto (JPG, PNG, atau WEBP, maks. 3 MB)
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pilihFoto} /></label>
          )}
        </div>
      </fieldset>
      <button className="btn-lampu w-full sm:w-auto" disabled={muat}>{muat ? 'Mengirim…' : 'Kirim laporan'}</button>
    </form>
  );
}
