import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Plus, Search, ReceiptText, ChevronRight, Camera } from 'lucide-react';
import { purchaseBillApi } from '../services/api';

export function Bills() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const data = await purchaseBillApi.getAll({ search });
        setBills(data.bills);
      } catch (error) {
        console.error('Error fetching bills:', error);
      } finally {
        setLoading(false);
      }
    };
    
    const timer = setTimeout(() => {
      fetchBills();
    }, 300);
    
    return () => clearTimeout(timer);
  }, [search]);

  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  return (
    <div>
      <Header 
        title="Purchase Bills" 
        action={
          <div className="flex gap-2">
            <button onClick={() => navigate('/bills/scan')} className="text-accent flex items-center gap-1 font-medium bg-accent/10 px-3 py-1.5 rounded-full text-sm">
              <Camera size={16} /> Scan Bills
            </button>
          </div>
        } 
      />
      <div className="p-4 space-y-4">
        <Input 
          icon={Search} 
          placeholder="Search by invoice or supplier..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        {loading ? (
          <p className="text-center text-slate-500 py-10">Loading bills...</p>
        ) : bills.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <ReceiptText size={32} />
            </div>
            <h3 className="font-semibold text-slate-900 text-lg mb-1">No bills found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your search or add a new bill.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bills.map((bill) => (
              <Card key={bill.id} onClick={() => navigate(`/bill/${bill.id}`)}>
                <CardContent className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors">
                  <div>
                    <h3 className="font-semibold text-slate-900">{bill.supplier.name}</h3>
                    <p className="text-sm text-slate-500">{bill.invoiceNumber || 'Draft'} • {formatDate(bill.invoiceDate)}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${bill.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : bill.status === 'DRAFT' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                        {bill.status}
                      </span>
                      <span className="text-xs text-slate-400">{bill._count.items} items</span>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <p className="font-bold text-slate-900">₹{bill.totalAmount.toLocaleString('en-IN')}</p>
                    <ChevronRight size={18} className="text-slate-300" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
