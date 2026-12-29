import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Navbar from './components/Navbar.jsx';
import PublicFooter from './components/PublicFooter.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import SubmitPage from './pages/SubmitPage.jsx';
import StatusPage from './pages/StatusPage.jsx';
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminResetPasswordPage from './pages/admin/AdminResetPasswordPage.jsx';
import AdminProposalsPage from './pages/admin/AdminProposalsPage.jsx';
import AdminSchedulesPage from './pages/admin/AdminSchedulesPage.jsx';
import AdminImportantDatesPage from './pages/admin/AdminImportantDatesPage.jsx';
import AdminMasterDataPage from './pages/admin/AdminMasterDataPage.jsx';
import AdminRecapPage from './pages/admin/AdminRecapPage.jsx';

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <>
      <Navbar />
      <ToastContainer />
      <Routes>
        {/* Halaman Publik */}
        <Route path="/" element={<CalendarPage />} />
        <Route path="/ajukan" element={<SubmitPage />} />
        <Route path="/cek-status" element={<StatusPage />} />

        {/* Halaman Admin */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/usulan" replace />} />
          <Route path="usulan" element={<AdminProposalsPage />} />
          <Route path="jadwal" element={<AdminSchedulesPage />} />
          <Route path="tanggal-penting" element={<AdminImportantDatesPage />} />
          <Route path="master" element={<AdminMasterDataPage />} />
          <Route path="rekap" element={<AdminRecapPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdminRoute && <PublicFooter />}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
