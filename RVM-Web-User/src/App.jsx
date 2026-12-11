import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Shell from './components/Shell';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Start from './pages/Start';
import History from './pages/History';
import Profile from './pages/Profile';
import Wallet from './pages/Wallet';
import TransactionDetail from './pages/TransactionDetail';

function Protected({children}) { const {user,loading}=useAuth(); if(loading)return <div className="grid min-h-[60vh] place-items-center text-sm text-slate-500">Memeriksa sesi akun...</div>; return user?children:<Navigate to="/login" replace/>; }
function AppRoutes(){return <Routes><Route path="/login" element={<Shell><Login/></Shell>}/><Route path="/register" element={<Shell><Register/></Shell>}/><Route path="/" element={<Shell><Home/></Shell>}/><Route path="/start" element={<Shell><Start/></Shell>}/><Route path="/history" element={<Protected><Shell><History/></Shell></Protected>}/><Route path="/transaction/:id" element={<Protected><Shell><TransactionDetail/></Shell></Protected>}/><Route path="/wallet" element={<Protected><Shell><Wallet/></Shell></Protected>}/><Route path="/profile" element={<Protected><Shell><Profile/></Shell></Protected>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
export default function App(){return <AuthProvider><BrowserRouter><AppRoutes/></BrowserRouter></AuthProvider>}
