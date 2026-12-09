import { useEffect, useRef } from 'react';
import L from 'leaflet';

const PUSAT = [-5.4295, 105.2625]; // Bandar Lampung

// Peta OpenStreetMap. Jika `onPilih` diberikan, admin/pengguna dapat mengklik peta untuk menandai titik tiang.
export default function Peta({ lat, lng, onPilih, tinggi = 260 }) {
  const el = useRef(null); const peta = useRef(null); const titik = useRef(null);

  useEffect(() => {
    peta.current = L.map(el.current).setView(lat && lng ? [lat, lng] : PUSAT, lat && lng ? 17 : 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(peta.current);
    if (onPilih) peta.current.on('click', (e) => onPilih(Number(e.latlng.lat.toFixed(7)), Number(e.latlng.lng.toFixed(7))));
    return () => peta.current.remove();
  }, []);

  useEffect(() => {
    if (!peta.current) return;
    if (titik.current) { titik.current.remove(); titik.current = null; }
    if (lat && lng) {
      titik.current = L.circleMarker([lat, lng], { radius: 9, color: '#0f1c24', weight: 3, fillColor: '#f6b81a', fillOpacity: 1 }).addTo(peta.current);
      peta.current.setView([lat, lng], Math.max(peta.current.getZoom(), 16));
    }
  }, [lat, lng]);

  return <div ref={el} style={{ height: tinggi }} className="z-0 w-full overflow-hidden rounded-lg border border-slate-300" />;
}
