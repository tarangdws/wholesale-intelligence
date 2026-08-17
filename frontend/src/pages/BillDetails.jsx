import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { purchaseBillApi } from '../services/api';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { ArrowLeft, MapPin, Phone, ReceiptText, Package2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function BillDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBill = async () => {
      try {
        const data = await purchaseBillApi.getById(id);
        setBill(data);
      } catch (error) {
        console.error('Error fetching bill details:', error);
        toast.error('Failed to load bill details');
        navigate('/bills');
      } finally {
        setLoading(false);
      }
    };
    fetchBill();
  }, [id, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header
          title="Bill Details"
          action={
            <button onClick={() => navigate('/bills')} className="p-2 text-slate-600 rounded-full bg-slate-100">
              <ArrowLeft size={20} />
            </button>
          }
        />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-slate-500">Loading details...</p>
        </div>
      </div>
    );
  }

  if (!bill) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      <Header
        title="Bill Details"
        action={
          <button onClick={() => navigate('/bills')} className="p-2 text-slate-600 rounded-full bg-slate-100 active:bg-slate-200">
            <ArrowLeft size={20} />
          </button>
        }
      />

      <div className="p-4 space-y-4">
        {/* Supplier Info */}
        <Card>
          <CardContent className="p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">{bill.supplier?.name}</h2>
                <div className="flex items-center gap-1 text-sm text-slate-500">
                  <MapPin size={14} />
                  <span>{bill.supplier?.address || bill.supplier?.city || 'No address provided'}</span>
                </div>
                {bill.supplier?.phone && (
                  <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                    <Phone size={14} />
                    <span>{bill.supplier.phone}</span>
                  </div>
                )}
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${bill.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                bill.status === 'DRAFT' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>
                {bill.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 mt-2">
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Invoice No</p>
                <p className="font-semibold text-slate-900">{bill.invoiceNumber || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Invoice Date</p>
                <p className="font-semibold text-slate-900">{formatDate(bill.invoiceDate)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products List */}
        <div>
          <h3 className="font-bold text-slate-900 mb-3 px-1 flex items-center gap-2">
            <Package2 size={18} className="text-accent" />
            Purchased Products
          </h3>
          <div className="space-y-3">
            {bill.items?.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-900">{item.product?.name}</p>
                      <p className="text-sm text-slate-500 mt-1">
                        {item.quantity} {item.unit || item.product?.unit || 'unit'} × ₹{item.unitPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <p className="font-bold text-slate-900">
                      ₹{item.lineTotal?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Summary */}
        <Card className="bg-slate-900 shadow-xl mt-6 border-0">
          <CardContent className="p-5">
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{bill.subtotal?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {bill.tax > 0 && (
                <div className="flex justify-between">
                  <span>Tax Amount</span>
                  <span>₹{bill.tax?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              )}
              {bill.discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Discount</span>
                  <span>-₹{bill.discount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-end border-t border-slate-700 pt-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider mb-1">Grand Total</p>
                <div className="flex items-center gap-2">
                  <ReceiptText size={18} className="text-accent" />
                  <p className="text-2xl font-bold">₹{bill.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
