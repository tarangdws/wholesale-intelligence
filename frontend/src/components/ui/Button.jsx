import React from 'react';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  fullWidth = false,
  ...props 
}) {
  const baseStyle = 'inline-flex items-center justify-center rounded-2xl font-bold tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none active:scale-95 tap-highlight-transparent overflow-hidden relative group';
  
  const variants = {
    primary: 'bg-accent text-accent-foreground shadow-[0_8px_20px_-6px_rgba(99,102,241,0.5)] hover:shadow-[0_12px_24px_-8px_rgba(99,102,241,0.6)] hover:-translate-y-0.5 bg-gradient-to-tr from-accent to-accent-hover',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 shadow-sm border border-slate-200 hover:-translate-y-0.5',
    outline: 'border-2 border-slate-200 bg-white hover:border-accent hover:text-accent text-slate-700 shadow-sm hover:-translate-y-0.5',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-700',
    danger: 'bg-red-500 text-white shadow-[0_8px_20px_-6px_rgba(239,68,68,0.5)] hover:bg-red-600 hover:-translate-y-0.5',
  };

  const sizes = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-12 px-6 text-base', // Larger touch target for mobile (min 44px)
    lg: 'h-14 px-8 text-lg',
    icon: 'h-12 w-12',
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
