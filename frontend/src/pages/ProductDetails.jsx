import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { ArrowLeft, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { productApi } from '../services/api';

export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('latest');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodData, histData] = await Promise.all([
          productApi.getById(id),
          productApi.getHistory(id)
        ]);
        setProduct(prodData);
        setHistory(Array.isArray(histData) ? histData : []);
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const calculateStats = () => {
    if (history.length === 0) return { bestPrice: 0, lastPrice: 0, avgPrice: 0 };
    
    let lowest = history[0].unitPrice;
    let lowestSupplier = history[0].purchaseBill.supplier.name;
    let sum = 0;
    
    history.forEach(h => {
      if (h.unitPrice < lowest) {
        lowest = h.unitPrice;
        lowestSupplier = h.purchaseBill.supplier.name;
      }
      sum += h.unitPrice;
    });

    return {
      bestPrice: lowest,
      bestSupplier: lowestSupplier,
      lastPrice: history[0].unitPrice,
      lastSupplier: history[0].purchaseBill.supplier.name,
      avgPrice: sum / history.length
    };
  };

  if (loading) return <div className="p-10 text-center text-slate-500">Loading product...</div>;
  if (!product) return <div className="p-10 text-center text-slate-500">Product not found.</div>;

  const stats = calculateStats();

  const getPriceTrend = (currentPrice, previousPrice) => {
    if (!previousPrice) return <Minus className="text-slate-300" size={16} />;
    if (currentPrice < previousPrice) return <TrendingDown className="text-green-500" size={16} />;
    if (currentPrice > previousPrice) return <TrendingUp className="text-red-500" size={16} />;
    return <Minus className="text-slate-300" size={16} />;
  };

  const getSortedHistory = () => {
    // First, attach the chronological previous price to maintain accurate trends
    const historyWithTrends = history.map((h, idx) => ({
      ...h,
      chronologicalPrevPrice: idx < history.length - 1 ? history[idx + 1].unitPrice : null
    }));

    if (sortBy === 'lowest') {
      return historyWithTrends.sort((a, b) => a.unitPrice - b.unitPrice);
    }
    if (sortBy === 'highest') {
      return historyWithTrends.sort((a, b) => b.unitPrice - a.unitPrice);
    }
    return historyWithTrends; // 'latest' (default)
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-safe">
      <Header 
        title="Product Details" 
        action={
          <button onClick={() => navigate(-1)} className="p-2 text-slate-600 rounded-full bg-slate-100 active:bg-slate-200">
            <ArrowLeft size={20} />
          </button>
        } 
      />
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Product Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">{product.name}</h1>
          <p className="text-slate-500 font-medium">{product.packSize || product.unit} • {product.category?.name}</p>
        </div>

        {/* Intelligence Cards */}
        {history.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-accent/10 p-4 rounded-2xl border border-accent/20 flex flex-col justify-between">
              <div>
                <p className="text-xs text-accent font-semibold uppercase tracking-wider mb-1">Best Price</p>
                <p className="text-2xl font-bold text-accent">₹{stats.bestPrice}</p>
              </div>
              <p className="text-xs font-medium text-accent/80 mt-2 truncate max-w-full" title={stats.bestSupplier}>
                <span className="opacity-70">from</span> {stats.bestSupplier}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Last Price</p>
                <p className="text-2xl font-bold text-slate-900">₹{stats.lastPrice}</p>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-2 truncate max-w-full" title={stats.lastSupplier}>
                <span className="opacity-70">from</span> {stats.lastSupplier}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 text-center">
            <p className="text-amber-700 text-sm font-medium">No purchase history available for this product.</p>
          </div>
        )}

        {/* Purchase History */}
        {history.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-3 px-1">
              <h2 className="font-semibold text-slate-900 text-lg">Purchase History</h2>
              <select 
                className="text-xs bg-slate-200/60 border-none rounded-lg px-2 py-1.5 font-semibold text-slate-700 focus:ring-2 focus:ring-accent outline-none cursor-pointer"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="latest">Latest First</option>
                <option value="lowest">Lowest Price</option>
                <option value="highest">Highest Price</option>
              </select>
            </div>
            <div className="space-y-3">
              {getSortedHistory().map((h) => {
                const prevPrice = h.chronologicalPrevPrice;
                
                return (
                  <Card key={h.id}>
                    <CardContent className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-slate-900">{h.purchaseBill.supplier.name}</p>
                        <p className="text-xs text-slate-500">{formatDate(h.purchaseBill.invoiceDate)} • {h.quantity} {product.unit}</p>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <div className="flex items-center gap-1">
                          {getPriceTrend(h.unitPrice, prevPrice)}
                          <p className="font-bold text-lg text-slate-900">₹{h.unitPrice}</p>
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded uppercase mt-1">
                          {h.purchaseBill.invoiceNumber}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
