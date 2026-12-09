import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, KUNCI } from './api.js';

const Ctx = createContext(null);
export const useSesi = () => useContext(Ctx);

// Dua sesi terpisah: satu untuk pengguna, satu untuk admin/admin.
export function SesiProvider({ children }) {
  const [sesi, setSesi] = useState({ pengguna: null, admin: null });
  const [siap, setSiap] = useState(false);

  const keluar = useCallback((role) => {
    localStorage.removeItem(KUNCI[role]);
    setSesi((s) => ({ ...s, [role]: null }));
  }, []);

  useEffect(() => {
    (async () => {
      const hasil = { pengguna: null, admin: null };
      for (const role of ['pengguna', 'admin']) {
        if (!localStorage.getItem(KUNCI[role])) continue;
        try {
          const { user } = await api('/auth/me', { role });
          // Token dengan peran yang tidak sesuai tidak dipakai.
          if (user.role === role) hasil[role] = user; else localStorage.removeItem(KUNCI[role]);
        } catch { localStorage.removeItem(KUNCI[role]); }
      }
      setSesi(hasil); setSiap(true);
    })();
    const habis = (e) => keluar(e.detail);
    window.addEventListener('sesi-habis', habis);
    return () => window.removeEventListener('sesi-habis', habis);
  }, [keluar]);

  const simpan = (role, token, user) => { localStorage.setItem(KUNCI[role], token); setSesi((s) => ({ ...s, [role]: user })); };
  const ubahUser = (role, user) => setSesi((s) => ({ ...s, [role]: user }));

  return <Ctx.Provider value={{ sesi, siap, simpan, keluar, ubahUser }}>{children}</Ctx.Provider>;
}
