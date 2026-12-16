import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';

const pageTitles = {
  '/': 'Dashboard Monitoring',
  '/users': 'Manajemen Pengguna',
  '/machines': 'Manajemen Mesin RVM',
  '/material-prices': 'Harga Jual Material',
  '/transactions': 'Monitoring Transaksi RVM',
};

function DashboardIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16 0v-2a4 4 0 00-3-3.87M14 3.13a4 4 0 010 7.75M10 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}

function MachineIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <rect
        x="5"
        y="2.5"
        width="14"
        height="19"
        rx="2"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 6h8M8 10h8M9 15h6M10 18h4"
      />
    </svg>
  );
}

function PriceIcon() {
  return <span className="inline-flex h-5 w-5 items-center justify-center text-[11px] font-black tracking-tighter">Rp</span>;
}

function TransactionIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
      />
    </svg>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  const title =
    pageTitles[location.pathname] || 'ECORETURN';

  const initial = (user?.name || 'A')
    .charAt(0)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
      isActive
        ? 'bg-lime-300 text-[#043927] shadow-lg shadow-lime-950/20'
        : 'text-slate-300 hover:bg-emerald-900/70 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-[#f0f8f3] md:flex">
      {/* Sidebar */}
      <aside className="flex w-full flex-col bg-[#043927] text-white md:fixed md:inset-y-0 md:w-64">

        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300 text-[#043927]">
            <svg
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 7h10l-2-2m2 2l-2 2M17 17H7l2 2m-2-2l2-2M5 12a7 7 0 0112-5m2 5a7 7 0 01-12 5"
              />
            </svg>
          </div>

          <div>
            <p className="text-lg font-extrabold tracking-wide">
              ECORETURN
            </p>
            <p className="text-xs text-emerald-300">
              SMART RVM ECOSYSTEM
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Menu Utama
          </p>

          <nav className="space-y-2">
            {/* Dashboard */}
            <NavLink
              to="/"
              end
              className={linkClass}
            >
              <DashboardIcon />
              Dashboard
            </NavLink>

            {/* Menu Admin */}
            {isAdmin && (
              <>
                <NavLink
                  to="/machines"
                  className={linkClass}
                >
                  <MachineIcon />
                  Manajemen Mesin
                </NavLink>

                <NavLink
                  to="/users"
                  className={linkClass}
                >
                  <UsersIcon />
                  Pengguna
                </NavLink>

                <NavLink
                  to="/material-prices"
                  className={linkClass}
                >
                  <PriceIcon />
                  Harga Material
                </NavLink>

                <NavLink
                  to="/transactions"
                  className={linkClass}
                >
                  <TransactionIcon />
                  Monitoring Transaksi
                </NavLink>
              </>
            )}
          </nav>
        </div>

        {/* User Profile and Logout */}
        <div className="mt-auto border-t border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-300 text-[#043927] font-bold">
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.name}
              </p>

              <p className="text-xs capitalize text-emerald-300">
                {user?.role}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="mt-5 w-full rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Keluar dari akun
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 md:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-emerald-100 bg-white/90 px-5 backdrop-blur md:px-9">
          <div>
            <p className="text-xs font-medium text-slate-400">
              ECORETURN / Admin
            </p>

            <h1 className="mt-1 text-xl font-bold text-slate-800">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Sistem Monitoring Aktif
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              {initial}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-5 md:p-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
