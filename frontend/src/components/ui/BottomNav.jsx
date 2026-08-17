import React from 'react';
import { NavLink } from 'react-router-dom';
import { Search, ReceiptText, Package, Menu } from 'lucide-react';

export function BottomNav() {
  const navItems = [
    { name: 'Search', path: '/', icon: Search },
    { name: 'Bills', path: '/bills', icon: ReceiptText },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'More', path: '/more', icon: Menu },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] glassmorphism border-t border-slate-200/60 shadow-[0_-4px_24px_-8px_rgba(0,0,0,0.05)] pb-safe">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto w-full">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 tap-highlight-transparent ${
                isActive ? 'text-accent scale-110' : 'text-slate-400 hover:text-slate-800'
              }`
            }
          >
            <item.icon size={22} strokeWidth={2.5} className="transition-transform duration-300" />
            <span className="text-[10px] font-semibold">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
