import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from '../components/ui/BottomNav';

export function MobileLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <main className="flex-1 pb-16 w-full max-w-md mx-auto relative bg-slate-50 shadow-sm min-h-screen border-x border-slate-200">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
