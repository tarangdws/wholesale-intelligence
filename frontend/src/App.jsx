import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        <Route element={<MobileLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/bills" element={<Bills />} />
          <Route path="/products" element={<Products />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/more" element={<More />} />
        </Route>
        <Route path="/bills/new" element={<CreateBill />} />
        <Route path="/bills/scan" element={<ScanBills />} />
        <Route path="/bill/:id" element={<BillDetails />} />
        <Route path="/product/:id" element={<ProductDetails />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
