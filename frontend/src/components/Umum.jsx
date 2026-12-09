import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Copy, Check, TriangleAlert } from 'lucide-react';
import { STATUS, URGENSI, tgl } from '../label.js';

export const Logo = ({ gelap = false, kecil = false }) => {
  const gambar = (
    <img src={kecil ? '/logo-icon.png' : '/logo.png'} alt="LaporPJU Bandar Lampung" style={{ height: kecil ? 34 : gelap ? 46 : 54, width: 'auto' }} />
  );
  // Di latar gelap logo ditaruh pada pelat putih agar teks navy tetap terbaca.
  return gelap ? <span className="inline-flex rounded-lg bg-white px-2.5 py-1.5">{gambar}</span> : gambar;
};

export const Lencana = ({ status }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS[status].kelas}`}>{STATUS[status].teks}</span>
);

export const Peringatan = ({ jenis = 'galat', children }) => children ? (
  <div role="alert" className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${jenis === 'galat' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>
    {jenis === 'galat' ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
    <span>{children}</span>
  </div>
) : null;

export const Memuat = () => (
  <div className="flex items-center justify-center gap-2 py-16 text-slate-500"><Loader2 className="animate-spin" size={20} /> Memuat data…</div>
);

export const Kosong = ({ judul, isi, aksi }) => (
  <div className="px-6 py-14 text-center">
    <p className="font-semibold text-slate-800">{judul}</p>
    {isi && <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{isi}</p>}
    {aksi && <div className="mt-4">{aksi}</div>}
  </div>
);

export const Urgensi = ({ nilai }) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${URGENSI[nilai].kelas}`}>
    {nilai === 'prioritas' && <TriangleAlert size={12} />}{URGENSI[nilai].teks}
  </span>
);

export function SalinKode({ kode, gelap = false }) {
  const [ok, setOk] = useState(false);
  const salin = async () => {
    try { await navigator.clipboard.writeText(kode); }
    catch { const t = document.createElement('textarea'); t.value = kode; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    setOk(true); setTimeout(() => setOk(false), 1800);
  };
  return (
    <button type="button" onClick={salin} className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${gelap ? 'border-white/20 text-white hover:bg-white/10' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
      {ok ? <><Check size={14} className="text-emerald-600" />Tersalin</> : <><Copy size={14} />Salin kode</>}
    </button>
  );
}

// Riwayat perubahan status (audit trail): status lama ke baru, keterangan, dan admin yang mengubah.
export const Linimasa = ({ riwayat }) => (
  <ol className="relative ml-2 border-l-2 border-slate-200">
    {[...riwayat].reverse().map((r, i) => (
      <li key={i} className="mb-5 ml-5 last:mb-0">
        <span className={`absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full ring-4 ring-white ${i === 0 ? 'bg-lampu-500' : 'bg-slate-300'}`} />
        <div className="flex flex-wrap items-center gap-2">
          {r.status_lama && r.status_lama !== r.status && <><Lencana status={r.status_lama} /><span className="text-xs text-slate-400">menjadi</span></>}
          <Lencana status={r.status} /><span className="text-xs text-slate-500">{tgl(r.created_at, true)}</span>
        </div>
        {r.catatan && <p className="mt-1 text-sm text-slate-700">{r.catatan}</p>}
        <p className="text-xs text-slate-500">{r.admin ? `Diubah oleh Admin ${r.admin}` : 'Dicatat otomatis oleh sistem'}</p>
      </li>
    ))}
  </ol>
);

export const Medan = ({ label, bantu, children }) => (
  <div><label className="label">{label}</label>{children}{bantu && <p className="mt-1 text-xs text-slate-500">{bantu}</p>}</div>
);
