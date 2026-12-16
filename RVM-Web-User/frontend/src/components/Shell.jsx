import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Shell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navClass = ({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-lime-300 text-[#043927]' : 'text-emerald-50/85 hover:bg-white/10 hover:text-white'}`;
  return <div className="min-h-screen bg-[#f6faf7] text-slate-800">
    <header className="sticky top-0 z-30 border-b border-emerald-800/50 bg-[#043927]/95 text-white shadow-lg shadow-emerald-950/10 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-lime-300 text-xl text-[#043927] shadow-lg shadow-lime-300/20">♻</span>
          <span><b className="block text-lg font-extrabold tracking-tight">EcoReturn</b><small className="block -mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-lime-300">SMART RVM ECOSYSTEM</small></span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          <NavLink to="/" end className={navClass}>Beranda</NavLink>
          <NavLink to="/history" className={navClass}>Riwayat</NavLink>
          <NavLink to="/wallet" className={navClass}>Wallet</NavLink>
          <NavLink to="/profile" className={navClass}>Profil</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          {user ? <><span className="hidden text-sm font-semibold text-emerald-100 md:inline">Hai, {user.name?.split(' ')[0]}</span><button onClick={async () => { await logout(); navigate('/login'); }} className="rounded-full border border-white/20 px-3 py-2 text-xs font-bold text-white hover:bg-white/10">Keluar</button></> : <Link to="/login" className="rounded-full bg-lime-300 px-4 py-2 text-sm font-bold text-[#043927] shadow-md shadow-lime-300/20 hover:bg-lime-200">Masuk</Link>}
        </div>
      </div>
    </header>
    <main>{children}</main>
    <footer className="mt-16 border-t border-emerald-100 bg-white"><div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6"><span>© {new Date().getFullYear()} EcoReturn · RVM Deposit System</span><span>Setor kemasan hari ini, jaga lingkungan esok hari.</span></div></footer>
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-3 py-2 backdrop-blur sm:hidden">
      {[['/','⌂','Beranda'],['/history','↻','Riwayat'],['/wallet','◈','Wallet'],['/profile','◎','Profil']].map(([to,icon,label]) => <NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold ${isActive?'text-emerald-700':'text-slate-400'}`}><span className="text-xl">{icon}</span>{label}</NavLink>)}
    </nav>
  </div>;
}
