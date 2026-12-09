import { useEffect, useState } from 'react';
import { CATATAN_PRESET } from '../label.js';

// Dropdown catatan penanganan. Untuk status Selesai/Ditolak catatan wajib, jadi otomatis terisi pilihan pertama.
export default function CatatanPilihan({ status, nilai, ubah }) {
  const [lain, setLain] = useState(false);
  const wajib = ['selesai', 'ditolak'].includes(status);
  const pilihan = CATATAN_PRESET[status] || [];

  useEffect(() => { setLain(false); ubah(wajib ? pilihan[0] : ''); }, [status]);

  const nilaiSelect = lain ? '__lain' : nilai;
  const ganti = (e) => {
    const v = e.target.value;
    if (v === '__lain') { setLain(true); ubah(''); } else { setLain(false); ubah(v); }
  };

  return (
    <div className="space-y-2">
      <select className="input" value={nilaiSelect} onChange={ganti} aria-label="Catatan penanganan">
        <option value="" disabled={wajib}>{wajib ? 'Pilih catatan…' : 'Tanpa catatan'}</option>
        {pilihan.map((c) => <option key={c} value={c}>{c}</option>)}
        <option value="__lain">Tulis sendiri…</option>
      </select>
      {lain && <textarea rows={2} maxLength={500} className="input" autoFocus value={nilai} onChange={(e) => ubah(e.target.value)} placeholder="Ketik catatan untuk pelapor" />}
    </div>
  );
}
