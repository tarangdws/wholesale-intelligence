import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from '../components/ui/BottomNav';
import { Sidebar } from '../components/ui/Sidebar';

export function MobileLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar />
      <main className="flex-1 pb-16 md:pb-0 w-full max-w-md md:max-w-none mx-auto md:mx-0 relative bg-slate-50 shadow-sm min-h-screen border-x border-slate-200">
        <Outlet />
      </main>
      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
