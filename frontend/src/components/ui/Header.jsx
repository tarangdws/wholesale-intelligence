import React from 'react';

export function Header({ title, action }) {
  return (
    <div className="sticky top-0 z-40 glassmorphism border-b border-slate-200/60 shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 max-w-md mx-auto w-full">
        <h1 className="text-xl font-bold font-display text-slate-900 tracking-tight">{title}</h1>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}
