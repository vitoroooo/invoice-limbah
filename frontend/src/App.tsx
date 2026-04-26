import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import RequireAuth from "./components/RequireAuth";
import Dashboard from "./pages/Dashboard";
import FactoriesPage from "./pages/FactoriesPage";
import InvoiceListPage from "./pages/InvoiceListPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ScrapTypesPage from "./pages/ScrapTypesPage";
import UploadPage from "./pages/UploadPage";
import { useAuth } from "./lib/auth";

export default function App() {
  const { loading } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">Memuat...</div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload/:kind" element={<UploadPage />} />
        <Route path="/invoices/:kind" element={<InvoiceListPage />} />
        <Route path="/master/factories" element={<FactoriesPage />} />
        <Route path="/master/scrap-types" element={<ScrapTypesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
