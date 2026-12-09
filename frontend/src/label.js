export const STATUS = {
  menunggu: { teks: 'Menunggu Verifikasi', kelas: 'bg-amber-50 text-amber-800 ring-amber-600/30' },
  diproses: { teks: 'Sedang Diproses', kelas: 'bg-sky-50 text-sky-800 ring-sky-600/30' },
  selesai: { teks: 'Selesai Diperbaiki', kelas: 'bg-emerald-50 text-emerald-800 ring-emerald-600/30' },
  ditolak: { teks: 'Ditolak / Duplikat', kelas: 'bg-rose-50 text-rose-800 ring-rose-600/30' },
};
export const KATEGORI = {
  mati_total: 'Lampu Mati Total',
  redup: 'Lampu Redup',
  berkedip: 'Lampu Berkedip',
  tiang_miring: 'Tiang Miring/Roboh',
  kabel_terjuntai: 'Kabel Terjuntai/Korslet',
  panel_rusak: 'Panel/Box Rusak',
};
export const URGENSI = {
  normal: { teks: 'Normal', kelas: 'bg-slate-100 text-slate-700 ring-slate-500/20' },
  prioritas: { teks: 'Prioritas', kelas: 'bg-red-100 text-red-800 ring-red-600/30' },
};
export const tgl = (s, jam = false) =>
  new Date(String(s).replace(' ', 'T')).toLocaleString('id-ID', jam
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'long', year: 'numeric' });

// Catatan siap pakai untuk Admin, sesuai status baru.
export const CATATAN_PRESET = {
  menunggu: ['Laporan diterima dan menunggu verifikasi.'],
  diproses: [
    'Laporan sudah diverifikasi, tim lapangan dijadwalkan ke lokasi.',
    'Sedang menunggu material atau suku cadang.',
    'Sedang dikoordinasikan dengan pihak terkait.',
  ],
  selesai: [
    'Lampu sudah diperbaiki dan menyala normal.',
    'Tiang atau kabel sudah diganti dan sudah diperiksa.',
    'Perbaikan selesai. Mohon laporkan kembali jika masalah berulang.',
  ],
  ditolak: [
    'Laporan duplikat dengan tiket sebelumnya pada titik yang sama.',
    'Lokasi tidak dapat ditemukan. Mohon kirim ulang dengan patokan yang lebih jelas.',
    'Kerusakan di luar kewenangan layanan PJU Kota Bandar Lampung.',
  ],
};
