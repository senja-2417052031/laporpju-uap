import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { Map as IkonPeta, PlusCircle, ClipboardList, UserRound, LogOut, Clock, Wrench, CheckCircle2, XCircle, Plus, Minus,
  PanelLeftClose, PanelLeftOpen, ImageOff, MapPinOff, LocateFixed } from 'lucide-react';
import { api } from '../../api.js';
import { useSesi } from '../../sesi.jsx';
import { Logo, Lencana, Memuat, Peringatan, Urgensi } from '../../components/Umum.jsx';
import Lonceng from '../../components/Lonceng.jsx';
import { KATEGORI, STATUS, tgl } from '../../label.js';

const META = {
  menunggu: { warna: '#d97706', ikon: Clock },
  diproses: { warna: '#0284c7', ikon: Wrench },
  selesai: { warna: '#059669', ikon: CheckCircle2 },
  ditolak: { warna: '#e11d48', ikon: XCircle },
};
const MENU = [
  { to: '/pengguna', teks: 'Beranda Peta', ikon: IkonPeta, end: true },
  { to: '/pengguna/lapor', teks: 'Formulir Laporan', ikon: PlusCircle },
  { to: '/pengguna/riwayat', teks: 'Riwayat Saya', ikon: ClipboardList },
  { to: '/pengguna/profil', teks: 'Profil', ikon: UserRound },
];
const sapa = () => { const j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; };

// Cincin progres: porsi tiap status dari seluruh laporan pengguna.
function Cincin({ n, total, warna }) {
  const R = 16; const K = 2 * Math.PI * R; const p = total ? n / total : 0;
  return (
    <svg viewBox="0 0 40 40" className="h-12 w-12 shrink-0" aria-hidden="true">
      <circle cx="20" cy="20" r={R} fill="none" stroke="#e2e8f0" strokeWidth="5" />
      <circle cx="20" cy="20" r={R} fill="none" stroke={warna} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${p * K} ${K}`} transform="rotate(-90 20 20)" />
      <text x="20" y="24" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">{n}</text>
    </svg>
  );
}

const ikonPin = (status, prioritas, terpilih) => L.divIcon({
  className: 'pin-wrap', iconSize: [34, 42], iconAnchor: [17, 42], tooltipAnchor: [0, -38],
  html: `<div class="pin ${prioritas ? 'pin-pulse' : ''} ${terpilih ? 'pin-sel' : ''}"><svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true"><path d="M17 41C17 41 2 26 2 15a15 15 0 0 1 30 0c0 11-15 26-15 26z" fill="${META[status].warna}" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="15" r="6" fill="#fff"/></svg></div>`,
});

export default function PetaBeranda() {
  const { sesi, keluar } = useSesi(); const nav = useNavigate();
  const el = useRef(null); const peta = useRef(null); const lapisanSaya = useRef(null); const lapisanUmum = useRef(null); const sudahFit = useRef(false);
  const [d, setD] = useState(null); const [umum, setUmum] = useState([]); const [galat, setGalat] = useState('');
  const [pilih, setPilih] = useState(null); const [saring, setSaring] = useState(null); const [buka, setBuka] = useState(true);

  useEffect(() => {
    api('/pengguna/beranda', { role: 'pengguna' }).then(setD).catch((e) => setGalat(e.message));
    api('/publik/peta').then(setUmum).catch(() => {});
  }, []);

  const geser = () => (buka && window.innerWidth >= 768 ? 410 : 0);
  const kePeta = (l) => peta.current.flyToBounds(L.latLngBounds([[l.latitude, l.longitude], [l.latitude, l.longitude]]), { paddingTopLeft: [geser(), 0], maxZoom: 17, duration: 1.2 });
  const semuaPin = () => {
    const titik = (d?.laporan || []).filter((l) => l.latitude !== null).map((l) => [l.latitude, l.longitude]);
    if (titik.length && peta.current) peta.current.fitBounds(titik, { paddingTopLeft: [geser() + 40, 40], paddingBottomRight: [40, 40], maxZoom: 15 });
  };

  // Peta dasar bergaya terang agar pin dan teks tetap kontras.
  useEffect(() => {
    peta.current = L.map(el.current, { zoomControl: false }).setView([-5.4295, 105.2625], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(peta.current);
    lapisanUmum.current = L.layerGroup().addTo(peta.current); lapisanSaya.current = L.layerGroup().addTo(peta.current);
    return () => { peta.current.remove(); peta.current = null; };
  }, []);

  useEffect(() => {
    if (!peta.current) return;
    lapisanUmum.current.clearLayers();
    umum.forEach((l) => L.circleMarker([l.latitude, l.longitude], { radius: 6, color: '#fff', weight: 1.5, fillColor: '#64748b', fillOpacity: 0.55 })
      .bindTooltip(`Laporan warga lain · ${KATEGORI[l.kategori]}<br/>${l.kecamatan}`).addTo(lapisanUmum.current));
  }, [umum]);

  useEffect(() => {
    if (!peta.current || !d) return;
    lapisanSaya.current.clearLayers();
    d.laporan.filter((l) => l.latitude !== null && (!saring || l.status === saring)).forEach((l) => {
      L.marker([l.latitude, l.longitude], { icon: ikonPin(l.status, l.urgensi === 'prioritas' && ['menunggu', 'diproses'].includes(l.status), pilih === l.id), zIndexOffset: pilih === l.id ? 1000 : 0, keyboard: false })
        .bindTooltip(`${l.kode} · ${KATEGORI[l.kategori]}<br/>${STATUS[l.status].teks}`, { direction: 'top' })
        .on('click', () => { setPilih(l.id); document.getElementById(`kartu-${l.id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); })
        .addTo(lapisanSaya.current);
    });
    if (!sudahFit.current) { sudahFit.current = true; semuaPin(); }
  }, [d, saring, pilih]);

  const pilihLaporan = (l) => { setPilih(l.id); if (l.latitude !== null) kePeta(l); };
  const daftar = d ? d.laporan.filter((l) => !saring || l.status === saring) : [];

  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-200">
      <div ref={el} className="peta-bersih absolute inset-0 z-0" aria-label="Peta laporan lampu PJU di Kota Bandar Lampung" />

      {/* Panel samping melayang */}
      <aside className={`absolute z-10 flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/90 shadow-2xl backdrop-blur-md transition-transform duration-300
        left-3 top-3 bottom-3 w-[390px] max-md:inset-x-2 max-md:bottom-2 max-md:top-auto max-md:w-auto max-md:max-h-[58vh]
        ${buka ? 'translate-x-0 max-md:translate-y-0' : '-translate-x-[110%] max-md:translate-x-0 max-md:translate-y-[115%]'}`}>
        <div className="shrink-0 border-b border-slate-200/80 px-4 pb-3 pt-3">
          <div className="flex items-center justify-between gap-2">
            <Link to="/"><Logo /></Link>
            <div className="flex items-center gap-1.5">
              <Lonceng userId={sesi.pengguna.id} />
              <button onClick={() => { keluar('pengguna'); nav('/'); }} className="btn-garis !px-3 !py-2" aria-label="Keluar"><LogOut size={16} /><span className="max-md:hidden">Keluar</span></button>
              <button onClick={() => setBuka(false)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-50" aria-label="Sembunyikan panel"><PanelLeftClose size={16} /></button>
            </div>
          </div>
          <p className="mt-2 text-sm text-slate-600">{sapa()}, <span className="font-bold text-malam-900">{sesi.pengguna.nama.split(' ')[0]}</span>.{d && ` Anda memiliki ${d.total} laporan.`}</p>
          <nav className="mt-3 grid grid-cols-2 gap-1.5" aria-label="Menu Pengguna">
            {MENU.map(({ to, teks, ikon: Ikon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-malam-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}><Ikon size={16} />{teks}</NavLink>
            ))}
          </nav>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {galat && <Peringatan>{galat}</Peringatan>}
          {!d && !galat && <Memuat />}
          {d && (
            <>
              <section aria-label="Statistik laporan">
                <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-bold text-malam-900">Status laporan saya</h2>
                  {saring && <button onClick={() => setSaring(null)} className="text-xs font-semibold text-sky-700 hover:underline">Tampilkan semua</button>}</div>
                <div className="space-y-2">
                  {Object.entries(STATUS).map(([k, v]) => {
                    const { warna, ikon: Ikon } = META[k];
                    return (
                      <button key={k} onClick={() => setSaring(saring === k ? null : k)} aria-pressed={saring === k}
                        className={`flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-2 text-left transition hover:shadow ${saring === k ? 'border-lampu-500 ring-2 ring-lampu-400/60' : 'border-slate-200'}`}>
                        <Cincin n={d[k]} total={d.total} warna={warna} />
                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-malam-900">{v.teks}</span>
                          <span className="block text-xs text-slate-500">{d.total ? Math.round((d[k] / d.total) * 100) : 0}% dari seluruh laporan</span></span>
                        <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `${warna}1a`, color: warna }}><Ikon size={16} /></span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section aria-label="Laporan terbaru">
                <h2 className="mb-2 text-sm font-bold text-malam-900">Laporan terbaru{saring && ` · ${STATUS[saring].teks}`}</h2>
                {daftar.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
                    {d.total === 0 ? 'Anda belum membuat laporan. Laporkan lampu jalan yang padam di sekitar Anda.' : 'Tidak ada laporan dengan status ini.'}
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {daftar.map((l) => (
                      <li key={l.id} id={`kartu-${l.id}`} className={`rounded-xl border bg-white p-3 transition ${pilih === l.id ? 'border-lampu-500 shadow-md ring-2 ring-lampu-400/50' : 'border-slate-200'}`}>
                        <button type="button" onClick={() => pilihLaporan(l)} className="flex w-full items-start gap-3 text-left" aria-label={`Tampilkan ${l.kode} di peta`}>
                          {l.foto ? <img src={l.foto} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-400"><ImageOff size={18} /></span>}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-mono text-xs font-bold text-malam-900">{l.kode}</span>
                            <span className="block text-sm font-semibold text-slate-800">{KATEGORI[l.kategori]}</span>
                            <span className="block truncate text-xs text-slate-500">{l.kecamatan}</span>
                          </span>
                        </button>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5"><Lencana status={l.status} />{l.urgensi === 'prioritas' && <Urgensi nilai="prioritas" />}
                          {l.latitude === null && <span className="flex items-center gap-1 text-xs text-slate-500"><MapPinOff size={13} />Tanpa titik peta</span>}</div>
                        <ol className="relative mt-3 ml-1.5 border-l-2 border-slate-200">
                          {[...l.riwayat].reverse().slice(0, 3).map((r, i) => (
                            <li key={i} className="mb-2 ml-4 last:mb-0">
                              <span className="absolute -left-[6px] mt-1 h-2.5 w-2.5 rounded-full ring-4 ring-white" style={{ background: i === 0 ? META[r.status].warna : '#cbd5e1' }} />
                              <p className="text-xs"><span className="font-semibold text-slate-800">{STATUS[r.status].teks}</span> <span className="text-slate-500">· {tgl(r.created_at)}</span></p>
                              {r.catatan && i === 0 && <p className="line-clamp-2 text-xs text-slate-600">{r.catatan}</p>}
                            </li>
                          ))}
                        </ol>
                        <Link to={`/pengguna/riwayat/${l.id}`} className="mt-2 inline-block text-xs font-semibold text-sky-700 hover:underline">Lihat detail laporan</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </aside>

      {!buka && (
        <button onClick={() => setBuka(true)} className="absolute left-3 top-3 z-10 inline-flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2.5 text-sm font-semibold text-malam-900 shadow-lg max-md:bottom-3 max-md:left-3 max-md:top-auto">
          <PanelLeftOpen size={18} />Buka panel
        </button>
      )}

      {/* Legenda dan kontrol peta */}
      <div className="absolute right-3 top-3 z-10 w-52 rounded-xl border border-white/60 bg-white/90 p-3 text-xs shadow-lg backdrop-blur-md max-md:hidden">
        <p className="font-bold text-malam-900">Keterangan pin</p>
        <ul className="mt-2 space-y-1.5 text-slate-700">
          {Object.entries(STATUS).map(([k, v]) => <li key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: META[k].warna }} />{v.teks}</li>)}
          <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-slate-500/60" />Laporan warga lain</li>
          <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full border-2 border-red-600" />Prioritas, belum selesai</li>
        </ul>
        <div className="mt-3 flex items-center gap-1.5">
          <button onClick={() => peta.current.zoomIn()} aria-label="Perbesar peta" className="rounded-lg border border-slate-300 bg-white p-1.5 hover:bg-slate-50"><Plus size={16} /></button>
          <button onClick={() => peta.current.zoomOut()} aria-label="Perkecil peta" className="rounded-lg border border-slate-300 bg-white p-1.5 hover:bg-slate-50"><Minus size={16} /></button>
          <button onClick={semuaPin} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-semibold hover:bg-slate-50"><LocateFixed size={14} />Semua laporan</button>
        </div>
      </div>

      {/* Tombol aksi mengambang */}
      <Link to="/pengguna/lapor" className={`fixed right-5 z-20 inline-flex items-center gap-2.5 rounded-full bg-lampu-400 py-3 pl-3 pr-5 font-extrabold text-malam-900 shadow-2xl transition hover:bg-lampu-500 hover:shadow-xl ${buka ? 'bottom-5 max-md:bottom-[calc(58vh+1.25rem)]' : 'bottom-5'}`}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-malam-900 text-lampu-400"><Plus size={20} strokeWidth={3} /></span>Buat Laporan Baru
      </Link>
    </div>
  );
}
