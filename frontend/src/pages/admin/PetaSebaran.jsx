import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { api } from '../../api.js';
import { Memuat, Peringatan } from '../../components/Umum.jsx';
import { KATEGORI, STATUS } from '../../label.js';
import DetailModal from './DetailModal.jsx';

const WARNA = { menunggu: '#d97706', diproses: '#0284c7', selesai: '#059669', ditolak: '#e11d48' };

export default function PetaSebaran() {
  const el = useRef(null); const peta = useRef(null); const lapisan = useRef(null);
  const [data, setData] = useState(null); const [galat, setGalat] = useState('');
  const [tampil, setTampil] = useState({ menunggu: true, diproses: true, selesai: true, ditolak: true }); const [saja, setSaja] = useState(false);
  const [buka, setBuka] = useState(null); const [muatUlang, setMuatUlang] = useState(0);

  useEffect(() => { api('/admin/peta', { role: 'admin' }).then(setData).catch((e) => setGalat(e.message)); }, [muatUlang]);

  useEffect(() => {
    if (!data || !el.current) return;
    if (!peta.current) {
      peta.current = L.map(el.current).setView([-5.4295, 105.2625], 12);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(peta.current);
      lapisan.current = L.layerGroup().addTo(peta.current);
    }
    lapisan.current.clearLayers();
    const dipilih = data.filter((l) => tampil[l.status] && (!saja || l.urgensi === 'prioritas'));
    dipilih.forEach((l) => {
      const prioritas = l.urgensi === 'prioritas';
      L.circleMarker([l.latitude, l.longitude], {
        radius: prioritas ? 12 : 8, color: prioritas ? '#7f1d1d' : '#ffffff', weight: prioritas ? 4 : 2, fillColor: WARNA[l.status], fillOpacity: 0.95,
      }).bindTooltip(`${l.kode} · ${KATEGORI[l.kategori]}${prioritas ? ' · PRIORITAS' : ''}<br/>${l.kecamatan}`).on('click', () => setBuka(l.id)).addTo(lapisan.current);
    });
    if (dipilih.length && !peta.current._sudahFit) { peta.current.fitBounds(dipilih.map((l) => [l.latitude, l.longitude]), { padding: [40, 40], maxZoom: 15 }); peta.current._sudahFit = true; }
  }, [data, tampil, saja]);

  useEffect(() => () => { if (peta.current) { peta.current.remove(); peta.current = null; } }, []);

  if (galat) return <Peringatan>{galat}</Peringatan>;
  const jumlah = data ? data.filter((l) => tampil[l.status] && (!saja || l.urgensi === 'prioritas')).length : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-malam-900">Peta sebaran laporan</h1>
          <p className="text-sm text-slate-600">{data ? `${jumlah} dari ${data.length} laporan berkoordinat ditampilkan.` : 'Memuat titik laporan…'} Klik titik untuk membuka detail.</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
        {Object.entries(STATUS).map(([k, v]) => (
          <label key={k} className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={tampil[k]} onChange={() => setTampil({ ...tampil, [k]: !tampil[k] })} />
            <span className="h-3 w-3 rounded-full" style={{ background: WARNA[k] }} />{v.teks}</label>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-medium text-red-800">
          <input type="checkbox" checked={saja} onChange={() => setSaja(!saja)} />
          <span className="h-3.5 w-3.5 rounded-full border-4 border-red-900 bg-white" />Hanya Prioritas</label>
      </div>
      {!data && <Memuat />}
      <div ref={el} style={{ height: '65vh', minHeight: 360 }} className={`z-0 w-full overflow-hidden rounded-lg border border-slate-300 ${data ? '' : 'hidden'}`} />
      <p className="text-xs text-slate-500">Titik dengan lingkar merah tua tebal adalah laporan Prioritas. Warna titik menunjukkan status penanganan.</p>
      {buka && <DetailModal id={buka} tutup={() => setBuka(null)} berubah={() => setMuatUlang((n) => n + 1)} ganti={setBuka} />}
    </div>
  );
}
