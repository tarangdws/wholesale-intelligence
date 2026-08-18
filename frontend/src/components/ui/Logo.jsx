import React from 'react';
import { Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Logo({ className = "w-16 h-16" }) {
  const { user } = useAuth() || {};
  const savedLogo = typeof window !== 'undefined' ? localStorage.getItem('businessLogo') : null;
  const logoUrl = user?.business?.logoUrl || savedLogo;

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="Business Logo"
        className={`${className} object-contain rounded-xl`}
      />
    );
  }

  return (
    <div className={`${className} bg-accent/10 text-accent rounded-xl flex items-center justify-center shadow-sm border border-accent/20`}>
      <Store size={className.includes('w-16') ? 32 : 24} />
    </div>
  );
}
