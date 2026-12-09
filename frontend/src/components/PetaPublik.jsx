import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { api } from '../api.js';
import { KATEGORI, STATUS } from '../label.js';

const WARNA = { diproses: '#0284c7', selesai: '#059669' };

// Peta publik di beranda: titik laporan yang sedang diproses atau selesai.
export default function PetaPublik() {
  const el = useRef(null); const [data, setData] = useState(null);
  useEffect(() => { api('/publik/peta').then(setData).catch(() => setData([])); }, []);
  useEffect(() => {
    if (!data || !el.current) return;
    const peta = L.map(el.current, { scrollWheelZoom: false }).setView([-5.4295, 105.2625], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(peta);
    data.forEach((l) => L.circleMarker([l.latitude, l.longitude], { radius: 9, color: '#fff', weight: 2, fillColor: WARNA[l.status], fillOpacity: 0.95 })
      .bindTooltip(`${KATEGORI[l.kategori]} · ${l.kecamatan}<br/>${STATUS[l.status].teks}`).addTo(peta));
    if (data.length) peta.fitBounds(data.map((l) => [l.latitude, l.longitude]), { padding: [40, 40], maxZoom: 14 });
    return () => peta.remove();
  }, [data]);

  return (
    <div>
      <div ref={el} style={{ height: 380 }} className="z-0 w-full overflow-hidden rounded-xl border border-slate-300" />
      <div className="mt-3 flex flex-wrap items-center gap-5 text-sm text-slate-600">
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: WARNA.diproses }} />Sedang diproses</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: WARNA.selesai }} />Selesai diperbaiki</span>
        {data && <span className="text-slate-500">{data.length} titik ditampilkan</span>}
      </div>
    </div>
  );
}
