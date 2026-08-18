import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { FileQuestion } from 'lucide-react';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-slate-200 p-4 rounded-full text-slate-500 mb-6">
        <FileQuestion size={48} />
      </div>
      <h1 className="text-3xl font-bold font-display text-slate-900 mb-2">404 - Page Not Found</h1>
      <p className="text-slate-500 mb-8 max-w-xs mx-auto">
        Oops! The page you are looking for doesn't exist or has been moved.
      </p>
      <Button onClick={() => navigate('/')} className="px-8">
        Return Home
      </Button>
    </div>
  );
}
