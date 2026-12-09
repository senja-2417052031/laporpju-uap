import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useSesi } from './sesi.jsx';
import { Memuat } from './components/Umum.jsx';
import LayoutPublik from './pages/LayoutPublik.jsx';
import Beranda from './pages/Beranda.jsx';
import BerandaPeta from './pages/BerandaPeta.jsx';
import Lacak from './pages/Lacak.jsx';
import MasukPengguna from './pages/MasukPengguna.jsx';
import DaftarPengguna from './pages/DaftarPengguna.jsx';
import LayoutPengguna from './pages/pengguna/LayoutPengguna.jsx';
import PetaBeranda from './pages/pengguna/PetaBeranda.jsx';
import BuatLaporan from './pages/pengguna/BuatLaporan.jsx';
import RiwayatPengguna from './pages/pengguna/Riwayat.jsx';
import DetailPengguna from './pages/pengguna/Detail.jsx';
import ProfilPengguna from './pages/pengguna/Profil.jsx';
import MasukAdmin from './pages/admin/MasukAdmin.jsx';
import LayoutAdmin from './pages/admin/LayoutAdmin.jsx';
import RingkasanAdmin from './pages/admin/Ringkasan.jsx';
import AntreanAdmin from './pages/admin/Antrean.jsx';
import PetaSebaran from './pages/admin/PetaSebaran.jsx';
import StatusSistem from './pages/admin/StatusSistem.jsx';

// Penjaga rute: akun pengguna tidak bisa membuka rute admin, dan sebaliknya.
function Penjaga({ role, children }) {
  const { sesi, siap } = useSesi(); const lokasi = useLocation();
  if (!siap) return <Memuat />;
  if (!sesi[role]) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} state={{ dari: lokasi.pathname }} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<LayoutPublik />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/opsi-2" element={<BerandaPeta />} />
        <Route path="/lacak" element={<Lacak />} />
        <Route path="/login" element={<MasukPengguna />} />
        <Route path="/register" element={<DaftarPengguna />} />
      </Route>

      <Route path="/pengguna" element={<Penjaga role="pengguna"><Outlet /></Penjaga>}>
        <Route index element={<PetaBeranda />} />
        <Route element={<LayoutPengguna />}>
          <Route path="lapor" element={<BuatLaporan />} />
          <Route path="riwayat" element={<RiwayatPengguna />} />
          <Route path="riwayat/:id" element={<DetailPengguna />} />
          <Route path="profil" element={<ProfilPengguna />} />
        </Route>
      </Route>

      <Route path="/admin/login" element={<MasukAdmin />} />
      <Route path="/admin" element={<Penjaga role="admin"><LayoutAdmin /></Penjaga>}>
        <Route index element={<RingkasanAdmin />} />
        <Route path="laporan" element={<AntreanAdmin />} />
        <Route path="peta" element={<PetaSebaran />} />
        <Route path="sistem" element={<StatusSistem />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
