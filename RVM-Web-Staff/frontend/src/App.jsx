import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext.jsx';

import ProtectedRoute, {
  AdminRoute,
} from './components/ProtectedRoute.jsx';

import Layout from './components/Layout.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Users from './pages/Users.jsx';
import Machines from './pages/Machines.jsx';
import MaterialPrices from './pages/MaterialPrices.jsx';
import NotFound from './pages/NotFound.jsx';
import Transactions from './pages/Transactions.jsx';

export default function App() {
  const basename =
    import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <AuthProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          {/* Halaman Login */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* Halaman Register */}
          <Route
            path="/register"
            element={<Register />}
          />

          {/* Halaman yang membutuhkan autentikasi */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard */}
            <Route
              index
              element={<Dashboard />}
            />

            {/* Manajemen Pengguna - Admin */}
            <Route
              path="/users"
              element={
                <AdminRoute>
                  <Users />
                </AdminRoute>
              }
            />

            {/* Manajemen Mesin RVM - Admin */}
            <Route
              path="/machines"
              element={
                <AdminRoute>
                  <Machines />
                </AdminRoute>
              }
            />

            {/* Harga Jual Material - Admin */}
            <Route
              path="/material-prices"
              element={
                <AdminRoute>
                  <MaterialPrices />
                </AdminRoute>
              }
            />
            {/* Monitoring Transaksi - Admin */}
            <Route
              path="/transactions"
              element={
              <AdminRoute>
                <Transactions />
              </AdminRoute>
              }
            />
          </Route>

          {/* Redirect */}
          <Route
            path="/home"
            element={<Navigate to="/" replace />}
          />

          {/* Halaman Tidak Ditemukan */}
          <Route
            path="/404"
            element={<NotFound />}
          />

          <Route
            path="*"
            element={<NotFound />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
