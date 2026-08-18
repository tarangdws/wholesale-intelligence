import React, { useState, useEffect } from 'react';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { reportsApi } from '../services/api';
import { TrendingUp, Users, ReceiptIndianRupee } from 'lucide-react';

export function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getOverview()
      .then(res => setData(res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-10 text-center text-slate-500">Loading reports...</div>;
  if (!data) return <div className="p-10 text-center text-red-500">Failed to load reports</div>;

  return (
    <div>
      <Header title="Business Reports" />
      <div className="p-4 space-y-6 mb-20">
        
        {/* Spend Overview */}
        <Card className="bg-gradient-to-br from-accent to-accent/80 text-white border-none">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-white/80 mb-2">
              <ReceiptIndianRupee size={18} />
              <h3 className="font-medium text-sm uppercase tracking-wider">Total Wholesale Spend</h3>
            </div>
            <p className="text-4xl font-bold font-display">₹{data.totalSpend?.toLocaleString('en-IN') || 0}</p>
          </CardContent>
        </Card>

        {/* Top Suppliers */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-1">
            <Users size={20} className="text-slate-500" />
            <h2 className="font-semibold text-slate-900">Top Suppliers</h2>
          </div>
          <Card>
            <CardContent className="p-0 divide-y divide-slate-100">
              {data.topSuppliers?.map((supplier, idx) => (
                <div key={idx} className="flex justify-between items-center p-4">
                  <span className="font-medium text-slate-900">{supplier.name}</span>
                  <span className="font-semibold text-slate-700">₹{supplier.spend.toLocaleString('en-IN')}</span>
                </div>
              ))}
              {(!data.topSuppliers || data.topSuppliers.length === 0) && (
                <div className="p-4 text-center text-slate-500 text-sm">No supplier data available.</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Price Trend Placeholder */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-1">
            <TrendingUp size={20} className="text-slate-500" />
            <h2 className="font-semibold text-slate-900">Price Trend Analytics</h2>
          </div>
          <Card>
            <CardContent className="p-8 text-center bg-slate-50 rounded-2xl">
              <p className="text-slate-500 text-sm">Upload more bills to unlock seasonal price inflation tracking for your top products.</p>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
