import React from 'react';

export function Card({ className = '', children, onClick, ...props }) {
  return (
    <div 
      className={`rounded-3xl border border-slate-100 bg-white/95 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform duration-200 tap-highlight-transparent hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-accent/20' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children }) {
  return <div className={`px-5 py-4 border-b border-slate-100 ${className}`}>{children}</div>;
}

export function CardContent({ className = '', children }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

export function CardTitle({ className = '', children }) {
  return <h3 className={`font-semibold text-slate-900 ${className}`}>{children}</h3>;
}
