import React, { forwardRef } from 'react';
import { Search } from 'lucide-react';

export const Input = forwardRef(({ 
  className = '', 
  icon: Icon,
  rightElement,
  error,
  ...props 
}, ref) => {
  return (
    <div className="relative w-full">
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Icon size={20} />
        </div>
      )}
      <input
        ref={ref}
        className={`flex h-14 w-full rounded-2xl border-2 ${error ? 'border-red-500' : 'border-slate-200'} bg-white px-4 py-2 text-base transition-all duration-300 placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-50 ${Icon ? 'pl-12' : ''} ${rightElement ? 'pr-12' : ''} ${className}`}
        {...props}
      />
      {rightElement && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 flex items-center justify-center">
          {rightElement}
        </div>
      )}
      {error && <span className="text-sm text-red-500 mt-1 ml-1">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
