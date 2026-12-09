// Pemanggil API. Token pengguna dan admin disimpan terpisah.
export const KUNCI = { pengguna: 'lpju_token_pengguna', admin: 'lpju_token_admin' };

export async function api(path, { method = 'GET', body, form, role } = {}) {
  const headers = {};
  const token = role && localStorage.getItem(KUNCI[role]);
  if (token) headers.Authorization = `Bearer ${token}`;
  let isi;
  if (form) isi = form;
  else if (body) { headers['Content-Type'] = 'application/json'; isi = JSON.stringify(body); }
  let res;
  try { res = await fetch(`/api${path}`, { method, headers, body: isi }); }
  catch { throw new Error('Tidak dapat terhubung ke server. Periksa koneksi Anda.'); }
  if (res.status === 401 && role) window.dispatchEvent(new CustomEvent('sesi-habis', { detail: role }));
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  if (!res.ok) throw new Error(data?.pesan || 'Terjadi kesalahan. Silakan coba lagi.');
  return data;
}

export async function unduhCsv(query, role) {
  const token = localStorage.getItem(KUNCI[role]);
  const res = await fetch(`/api/admin/laporan/ekspor?${query}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Gagal mengunduh data.');
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a'); a.href = url; a.download = 'laporan-pju.csv'; a.click();
  URL.revokeObjectURL(url);
}
