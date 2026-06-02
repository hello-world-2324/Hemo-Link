import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import HomeDashboard from "./pages/dashboard/HomeDashboard.jsx";
import InventoryPage from "./pages/dashboard/InventoryPage.jsx";
import RequestsPage from "./pages/dashboard/RequestsPage.jsx";
import HospitalsPage from "./pages/dashboard/HospitalsPage.jsx";
import PatientsPage from "./pages/dashboard/PatientsPage.jsx";
import DonorsPage from "./pages/dashboard/DonorsPage.jsx";
import BloodBanksPage from "./pages/dashboard/BloodBanksPage.jsx";
import ReportsPage from "./pages/dashboard/ReportsPage.jsx";
import UsersPage from "./pages/dashboard/UsersPage.jsx";

function PrivateRoute({ children }) {
  const { token, bootstrapping } = useAuth();
  if (bootstrapping) {
    return (
      <div className="flex min-h-full items-center justify-center bg-surface text-stone-500">
        Loading…
      </div>
    );
  }
  if (!token) return <Navigate to="/auth" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/auth" replace />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <AppLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<HomeDashboard />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="hospitals" element={<HospitalsPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="donors" element={<DonorsPage />} />
        <Route path="blood-banks" element={<BloodBanksPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route
          path="users"
          element={
            <AdminRoute>
              <UsersPage />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}
