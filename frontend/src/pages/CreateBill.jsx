import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { ArrowLeft, Search, Check, Plus, Trash2 } from 'lucide-react';
import { supplierApi, productApi, purchaseBillApi } from '../services/api';
import toast from 'react-hot-toast';

export function CreateBill() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // Form State
  const [supplierId, setSupplierId] = useState(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [items, setItems] = useState([]);
  
  // Data State
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  
  // UI State
  const [searchSupplier, setSearchSupplier] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [searchProduct, setSearchProduct] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qty, setQty] = useState('');
  const [rate, setRate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (step === 1) {
      supplierApi.getAll({ search: searchSupplier }).then(res => setSuppliers(res.suppliers));
    }
  }, [step, searchSupplier]);

  useEffect(() => {
    if (showProductSearch) {
      productApi.getAll({ search: searchProduct }).then(res => setProducts(res.products));
    }
  }, [showProductSearch, searchProduct]);

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => {
    if (step === 1) navigate('/bills');
    else setStep(s => s - 1);
  };

  const handleAddProduct = () => {
    if (!selectedProduct || !qty || !rate) return;
    setItems([...items, { 
      productId: selectedProduct.id, 
      name: selectedProduct.name,
      unit: selectedProduct.unit || 'unit',
      quantity: Number(qty), 
      unitPrice: Number(rate) 
    }]);
    setShowProductSearch(false);
    setSelectedProduct(null);
    setQty('');
    setRate('');
  };

  const handleRemoveItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await purchaseBillApi.create({
        supplierId,
        invoiceNumber,
        invoiceDate,
        items
      });
      toast.success('Purchase bill created successfully!');
      navigate('/bills');
    } catch (error) {
      console.error(error);
      toast.error('Failed to create bill');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep1 = () => (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Select Supplier</h2>
      <Input 
        icon={Search} 
        placeholder="Search supplier..." 
        value={searchSupplier}
        onChange={(e) => setSearchSupplier(e.target.value)}
      />
      <div className="space-y-2 mt-4">
        {suppliers.map(s => (
          <Card 
            key={s.id} 
            onClick={() => { setSupplierId(s.id); handleNext(); }}
            className={supplierId === s.id ? 'border-accent ring-1 ring-accent bg-accent/5' : ''}
          >
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold text-slate-900">{s.name}</p>
                <p className="text-sm text-slate-500">{s.city}</p>
              </div>
              {supplierId === s.id && <Check className="text-accent" />}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Invoice Details</h2>
      <div className="space-y-4 pt-2">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number</label>
          <Input 
            placeholder="e.g. INV-1023" 
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Date</label>
          <Input 
            type="date"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
          />
        </div>
        <div className="pt-4">
          <Button fullWidth onClick={handleNext} disabled={!invoiceNumber || !invoiceDate}>
            Continue to Products
          </Button>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="p-4 space-y-4 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-900">Products</h2>
        <span className="text-sm font-medium bg-slate-200 px-2 py-1 rounded">{items.length} added</span>
      </div>

      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-60">
          <p className="text-slate-500 mb-4 text-center">No products added to this bill yet.</p>
        </div>
      ) : (
        <div className="space-y-3 flex-1 overflow-auto">
          {items.map((item, idx) => (
            <Card key={idx}>
              <CardContent className="p-3 flex justify-between items-center">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.quantity} {item.unit} × ₹{item.unitPrice}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-bold text-slate-900">₹{item.quantity * item.unitPrice}</p>
                  <button onClick={() => handleRemoveItem(idx)} className="text-red-500 p-2 active:bg-red-50 rounded-full">
                    <Trash2 size={18} />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="pt-4 space-y-3">
        <Button variant="outline" fullWidth onClick={() => setShowProductSearch(true)} className="border-dashed border-2">
          <Plus size={18} className="mr-2" /> Add Product
        </Button>
        
        {items.length > 0 && (
          <Button fullWidth onClick={handleNext}>
            Review Bill
          </Button>
        )}
      </div>

      {/* Product Search Bottom Sheet / Modal */}
      {showProductSearch && (
        <div className="fixed inset-0 z-50 bg-black/50 flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl h-[85vh] flex flex-col animate-in slide-in-from-bottom-full duration-200">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg">Add Product</h3>
              <button onClick={() => { setShowProductSearch(false); setSelectedProduct(null); }} className="p-2 text-slate-500">Cancel</button>
            </div>
            
            <div className="p-4 flex-1 overflow-auto">
              {!selectedProduct ? (
                <>
                  <Input 
                    icon={Search} 
                    placeholder="Search product..." 
                    autoFocus
                    value={searchProduct}
                    onChange={(e) => setSearchProduct(e.target.value)}
                  />
                  <div className="mt-4 space-y-2">
                    {products.map(p => (
                      <div 
                        key={p.id} 
                        className="p-3 border-b border-slate-100 active:bg-slate-50"
                        onClick={() => setSelectedProduct(p)}
                      >
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-sm text-slate-500">{p.packSize || p.unit}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="bg-slate-50 p-4 rounded-xl mb-6">
                    <p className="font-bold text-slate-900 text-lg">{selectedProduct.name}</p>
                    <p className="text-sm text-slate-500">{selectedProduct.packSize || selectedProduct.unit}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                      <Input 
                        type="number" 
                        placeholder="0" 
                        value={qty}
                        onChange={(e) => setQty(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Rate (₹)</label>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={rate}
                        onChange={(e) => setRate(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="pt-6">
                    <Button fullWidth onClick={handleAddProduct} disabled={!qty || !rate}>
                      Add to Bill (₹{(Number(qty) * Number(rate) || 0).toFixed(2)})
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep4 = () => {
    const total = calculateTotal();
    const supplier = suppliers.find(s => s.id === supplierId);
    
    return (
      <div className="p-4 space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Review Bill</h2>
        
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-sm text-slate-500">Supplier</p>
              <p className="font-semibold text-slate-900">{supplier?.name}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Invoice No.</p>
              <p className="font-semibold text-slate-900">{invoiceNumber}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-sm text-slate-500 mb-2">Items ({items.length})</p>
            {items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span className="font-medium">₹{item.quantity * item.unitPrice}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
            <span className="font-bold text-slate-900">Total Amount</span>
            <span className="text-xl font-bold text-accent">₹{total.toLocaleString('en-IN')}</span>
          </div>
        </div>
        
        <Button fullWidth onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Confirming...' : 'Confirm Purchase'}
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-safe">
      <Header 
        title={`Step ${step} of 4`} 
        action={
          <button onClick={handleBack} className="p-2 text-slate-600 rounded-full bg-slate-100 active:bg-slate-200">
            <ArrowLeft size={20} />
          </button>
        } 
      />
      
      {/* Progress Bar */}
      <div className="h-1 w-full bg-slate-200">
        <div 
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>
    </div>
  );
}
