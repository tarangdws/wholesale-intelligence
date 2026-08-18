import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Search, ReceiptText, Package, Settings as SettingsIcon, LogOut, BarChart3, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from './Logo';

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Search },
    { name: 'Purchase Bills', path: '/bills', icon: ReceiptText },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Suppliers', path: '/suppliers', icon: Users },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex-col h-screen hidden md:flex sticky top-0 shrink-0">
      <div className="p-6 pb-2">
        <Logo className="w-12 h-12 mb-4 bg-white/10 text-white border-none" />
        <h2 className="text-xl font-bold text-white tracking-tight">{user?.business?.name || 'Radhe Traders'}</h2>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1">Wholesale Intelligence</p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                isActive 
                  ? 'bg-accent/20 text-accent' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`
            }
          >
            <item.icon size={20} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-slate-800 p-4 rounded-2xl mb-4 border border-slate-700">
          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
        </div>
        
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-left text-slate-400 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-colors font-medium"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
