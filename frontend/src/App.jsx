import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MobileLayout } from './layouts/MobileLayout';
import { Home } from './pages/Home';
import { Bills } from './pages/Bills';
import { Products } from './pages/Products';
import { Suppliers } from './pages/Suppliers';
import { More } from './pages/More';
import { CreateBill } from './pages/CreateBill';
import { ProductDetails } from './pages/ProductDetails';
import { ScanBills } from './pages/ScanBills';
import { BillDetails } from './pages/BillDetails';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Settings } from './pages/Settings';
import { Reports } from './pages/Reports';
import { NotFound } from './pages/NotFound';
import { Toaster } from 'react-hot-toast';
import { WifiOff } from 'lucide-react';

const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="bg-red-500 text-white px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 z-50 relative">
      <WifiOff size={16} />
      You are currently offline. Changes will be saved locally.
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <OfflineBanner />
        <Toaster position="top-center" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute><MobileLayout /></ProtectedRoute>}>
            <Route path="/" element={<Home />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/products" element={<Products />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/more" element={<More />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
          <Route path="/bills/new" element={<ProtectedRoute><CreateBill /></ProtectedRoute>} />
          <Route path="/bills/scan" element={<ProtectedRoute><ScanBills /></ProtectedRoute>} />
          <Route path="/bill/:id" element={<ProtectedRoute><BillDetails /></ProtectedRoute>} />
          <Route path="/product/:id" element={<ProtectedRoute><ProductDetails /></ProtectedRoute>} />
          
          {/* 404 Catch-All Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
