import { useEffect, useMemo, useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const number = (value) => new Intl.NumberFormat('id-ID').format(Number(value || 0));
const currency = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value || 0));

function Metric({ label, value, note, icon, accent = 'emerald' }) {
  const styles = {
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    blue: 'bg-blue-50 text-blue-700 ring-blue-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    violet: 'bg-violet-50 text-violet-700 ring-violet-100',
  };
  return <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-center justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl text-xl ring-1 ${styles[accent]}`}>{icon}</span><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">RVM data</span></div>
    <p className="mt-5 text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p><p className="mt-2 text-xs text-slate-400">{note}</p>
  </article>;
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return <section className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 ${className}`}><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold text-slate-900">{title}</h3><p className="mt-1 text-xs text-slate-500">{subtitle}</p></div>{action}</div>{children}</section>;
}

function TrendChart({ data }) {
  const max = Math.max(1, ...data.map((item) => Number(item.transactions || 0)));
  if (!data.length || data.every((item) => !Number(item.transactions))) return <div className="grid min-h-52 place-items-center rounded-xl bg-slate-50 text-center"><div><span className="text-3xl">▥</span><p className="mt-2 text-sm font-semibold text-slate-600">Belum ada transaksi selesai</p><p className="mt-1 text-xs text-slate-400">Grafik akan terisi otomatis setelah transaksi tercatat.</p></div></div>;
  return <div className="flex h-56 items-end gap-2 overflow-x-auto px-1 pb-1">{data.map((item) => { const value = Number(item.transactions || 0); const height = Math.max(5, value / max * 100); return <div key={item.key} className="flex min-w-[30px] flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] font-bold text-slate-500">{value || ''}</span><div className="flex h-40 w-full items-end rounded-t-lg bg-emerald-50"><div title={`${item.label}: ${value} transaksi`} className="w-full rounded-t-lg bg-gradient-to-t from-emerald-700 to-emerald-400 transition-all" style={{ height: `${height}%` }} /></div><span className="whitespace-nowrap text-[10px] font-medium text-slate-400">{item.label}</span></div>; })}</div>;
}

function MaterialBreakdown({ data }) {
  const points = (data || []).map((item) => ({
    ...item,
    pet: Number(item.pet_weight_kg || 0),
    other: Number(item.other_bottles_weight_kg || 0),
  }));
  if (!points.length) return <div className="grid min-h-40 place-items-center rounded-xl bg-slate-50 text-sm text-slate-400">Belum ada data komposisi material.</div>;
  const max = Math.max(1, ...points.flatMap((p) => [p.pet, p.other]));
  const x = (i) => points.length === 1 ? 50 : 30 + (i * 540 / (points.length - 1));
  const y = (v) => 175 - (v / max) * 145;
  const line = (key) => points.map((p, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(p[key])}`).join(' ');
  return <div>
    <div className="mb-4 flex flex-wrap gap-4 text-xs font-semibold"><span className="inline-flex items-center gap-2 text-slate-600"><i className="h-2.5 w-2.5 rounded-full bg-emerald-600"/> Botol plastik PET</span><span className="inline-flex items-center gap-2 text-slate-600"><i className="h-2.5 w-2.5 rounded-full bg-sky-500"/> Botol lainnya</span></div>
    <div className="overflow-x-auto"><svg viewBox="0 0 600 220" className="h-52 min-w-[480px] w-full" role="img" aria-label="Grafik garis berat botol plastik PET dan botol lainnya">
      {[0,1,2,3].map((n)=><g key={n}><line x1="30" x2="570" y1={30+n*48} y2={30+n*48} stroke="#e2e8f0" strokeDasharray="4 5"/><text x="22" y={34+n*48} textAnchor="end" fontSize="9" fill="#94a3b8">{(max*(3-n)/3).toFixed(1)}</text></g>)}
      <path d={line('pet')} fill="none" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d={line('other')} fill="none" stroke="#0ea5e9" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
      {points.map((p,i)=><g key={p.key}><circle cx={x(i)} cy={y(p.pet)} r="4" fill="#059669"/><circle cx={x(i)} cy={y(p.other)} r="4" fill="#0ea5e9"/><text x={x(i)} y="202" textAnchor="middle" fontSize="9" fill="#94a3b8">{p.label}</text></g>)}
    </svg></div>
    <p className="mt-1 text-[10px] text-slate-400">Sumbu vertikal: berat (kg). Data mengikuti periode grafik yang dipilih.</p>
    <div className="mt-3 grid grid-cols-2 gap-3"><div className="rounded-xl bg-emerald-50 p-3"><p className="text-xs text-emerald-700">Total PET</p><p className="mt-1 text-lg font-extrabold text-emerald-800">{points.reduce((a,p)=>a+p.pet,0).toLocaleString('id-ID',{maximumFractionDigits:2})} kg</p></div><div className="rounded-xl bg-sky-50 p-3"><p className="text-xs text-sky-700">Total botol lainnya</p><p className="mt-1 text-lg font-extrabold text-sky-800">{points.reduce((a,p)=>a+p.other,0).toLocaleString('id-ID',{maximumFractionDigits:2})} kg</p></div></div>
  </div>;
}

function Status({ status }) { const active = status === 'active'; return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}><span className={`h-1.5 w-1.5 rounded-full ${active?'bg-emerald-500':'bg-slate-400'}`}/>{active?'Aktif':'Tidak aktif'}</span>; }

export default function Dashboard() {
  const { user } = useAuth();
  const [stats,setStats]=useState(null); const [analytics,setAnalytics]=useState(null); const [machines,setMachines]=useState([]); const [transactions,setTransactions]=useState([]);
  const [period,setPeriod]=useState('weekly'); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
  const periodLabel=useMemo(()=>({daily:'7 hari terakhir',weekly:'8 minggu terakhir',monthly:'12 bulan terakhir',yearly:'5 tahun terakhir'}[period]),[period]);
  useEffect(()=>{let alive=true;setLoading(true);Promise.all([client.get('/dashboard/stats'),client.get('/dashboard/analytics',{params:{period}}),client.get('/machines'),client.get('/transactions',{params:{per_page:6}})]).then(([s,a,m,t])=>{if(!alive)return;setStats(s.data);setAnalytics(a.data);setMachines(m.data.data||[]);setTransactions(t.data.data||[]);setError('');}).catch(err=>{if(alive)setError(err.response?.data?.message||'Data dashboard tidak dapat dimuat. Pastikan API Laravel berjalan dan akun memiliki akses Admin.');}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};},[period]);
  if(loading&&!stats)return <div className="grid min-h-64 place-items-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600"/></div>;
  if(error&&!stats)return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-emerald-700">Ringkasan operasional</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Selamat datang, {user?.name?.split(' ')[0]}.</h2><p className="mt-1 text-sm text-slate-500">Pantau aktivitas setoran dan kondisi sistem RVM dari satu tempat.</p></div><div className="rounded-xl border border-emerald-100 bg-white px-3 py-2 text-xs font-semibold text-emerald-700">● Dashboard terhubung ke API</div></div>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Pengguna terdaftar" value={number(stats?.total_users)} note="Akun pengguna" icon="♙" accent="blue"/><Metric label="Mesin RVM aktif" value={`${number(stats?.active_machines)} / ${number(stats?.total_machines)}`} note="Mesin dengan status aktif" icon="♻"/><Metric label="Transaksi selesai" value={number(stats?.completed_transactions)} note={`${number(stats?.pending_transactions)} transaksi menunggu`} icon="▤" accent="violet"/><Metric label="Berat terkumpul" value={`${Number(stats?.total_weight_kg||0).toLocaleString('id-ID',{maximumFractionDigits:2})} kg`} note={`Insentif ${currency(stats?.total_incentive)}`} icon="⚖" accent="amber"/></section>
    <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
      <Panel title="Tren setoran kemasan" subtitle={`Jumlah transaksi berstatus selesai · ${periodLabel}`} action={<select value={period} onChange={e=>setPeriod(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none focus:border-emerald-500"><option value="daily">Harian</option><option value="weekly">Mingguan</option><option value="monthly">Bulanan</option><option value="yearly">Tahunan</option></select>}><TrendChart data={analytics?.trend||[]}/><div className="mt-4 flex flex-wrap gap-5 border-t border-slate-100 pt-4 text-xs"><span className="text-slate-500">Transaksi: <b className="text-slate-800">{number(analytics?.summary?.total_transactions)}</b></span><span className="text-slate-500">Berat: <b className="text-slate-800">{Number(analytics?.summary?.total_weight_kg||0).toLocaleString('id-ID')} kg</b></span><span className="text-slate-500">Insentif: <b className="text-slate-800">{currency(analytics?.summary?.total_incentive)}</b></span></div></Panel>
      <Panel title="Komposisi botol berdasarkan berat" subtitle="Perbandingan botol plastik PET dan botol lainnya"><MaterialBreakdown data={analytics?.trend||[]}/></Panel>
    </div>
    <div className="grid gap-5 xl:grid-cols-2">
      <Panel title="Status mesin RVM" subtitle="Daftar mesin yang terdaftar pada sistem" action={<a href="/machines" className="text-xs font-bold text-emerald-700 hover:underline">Kelola mesin →</a>}>
        {machines.length?<div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Mesin</th><th className="pb-3">Lokasi</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{machines.slice(0,6).map(m=><tr key={m.id}><td className="py-3 pr-3"><p className="font-bold text-slate-800">{m.name}</p><p className="mt-0.5 font-mono text-[10px] text-slate-400">{m.machine_code}</p></td><td className="py-3 pr-3 text-slate-500">{m.location||'—'}</td><td className="py-3"><Status status={m.status}/></td></tr>)}</tbody></table></div>:<p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">Belum ada mesin terdaftar.</p>}
      </Panel>
      <Panel title="Transaksi terbaru" subtitle="Transaksi terakhir yang masuk ke database" action={<a href="/transactions" className="text-xs font-bold text-emerald-700 hover:underline">Semua transaksi →</a>}>
        {transactions.length?<div className="space-y-3">{transactions.map(t=><div key={t.id} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{t.user_name||'Pengguna'} · {t.material_name}</p><p className="mt-1 text-[10px] text-slate-400">{t.transaction_code} · {new Date(t.created_at).toLocaleDateString('id-ID')}</p></div><div className="shrink-0 text-right"><p className="text-xs font-extrabold text-slate-800">{currency(t.total_price)}</p><span className={`text-[10px] font-bold ${t.status==='completed'?'text-emerald-600':t.status==='failed'?'text-rose-600':'text-amber-600'}`}>{t.status}</span></div></div>)}</div>:<p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">Belum ada transaksi.</p>}
      </Panel>
    </div>
    <div className="rounded-2xl bg-[#103d30] p-5 text-white sm:flex sm:items-center sm:justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-emerald-200">RVM monitor</p><h3 className="mt-1 text-lg font-extrabold">Pengelolaan setoran yang lebih terukur.</h3><p className="mt-1 text-xs text-emerald-100/75">Data dashboard dihitung dari transaksi berstatus selesai di database.</p></div><span className="mt-4 inline-flex rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-emerald-50 sm:mt-0">Live API data</span></div>
  </div>;
}
