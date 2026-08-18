import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Package, Users, ReceiptText, ChevronRight, Mic } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { searchApi, purchaseBillApi } from '../services/api';
import { useSpeech } from '../hooks/useSpeech';
import toast from 'react-hot-toast';

export function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [recentBills, setRecentBills] = useState([]);
  const [searching, setSearching] = useState(false);
  const { isListening, transcript, startListening, stopListening, supported } = useSpeech();

  // Fetch recent bills on mount
  useEffect(() => {
    purchaseBillApi.getAll({ limit: 3 }).then(res => setRecentBills(res.bills));
  }, []);

  // Debounced search
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 1) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    setSearching(true);
    const timer = setTimeout(() => {
      searchApi.global(searchQuery)
        .then(res => {
          setSearchResults(res);
          setSearching(false);
        })
        .catch(() => setSearching(false));
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Update search query when voice transcript arrives
  useEffect(() => {
    if (transcript) {
      setSearchQuery(transcript);
    }
  }, [transcript]);

  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      <div className="bg-primary text-primary-foreground px-4 pt-6 pb-6 rounded-b-3xl shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">{getGreeting()}</h1>
        </div>
        <p className="text-primary-foreground/80 mb-6">What are you looking for?</p>

        <div className="relative flex items-center group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none">
            <Search size={20} />
          </div>
          <input
            type="text"
            className="w-full h-14 bg-white rounded-2xl pl-12 pr-14 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-accent shadow-lg transition-all"
            placeholder={isListening ? "Listening..." : "Search product, bill or party..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button 
            onClick={() => supported ? (isListening ? stopListening : startListening()) : toast.error('Voice search is not supported in this browser. Please use Chrome or Safari.')}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:bg-slate-100 hover:text-accent'}`}
          >
            <Mic size={20} className={isListening ? "animate-bounce" : ""} />
          </button>
        </div>
      </div>

      <div className="px-4 py-6 flex-1 overflow-y-auto">

        {/* Search Results State */}
        {searchQuery.length >= 1 ? (
          <div className="space-y-6">
            {searching ? (
              <p className="text-center text-slate-500 py-10">Searching...</p>
            ) : searchResults ? (
              <>
                {searchResults.products?.length > 0 && (
                  <div>
                    <h2 className="font-semibold text-slate-500 uppercase tracking-wider text-xs mb-3">Products</h2>
                    <div className="space-y-2">
                      {searchResults.products.map(p => (
                        <Card key={p.id} onClick={() => navigate(`/product/${p.id}`)}>
                          <CardContent className="p-3 flex items-center gap-3 cursor-pointer">
                            <div className="bg-slate-100 p-2 rounded-lg text-slate-500"><Package size={20} /></div>
                            <div>
                              <p className="font-semibold text-slate-900">{p.name}</p>
                              <p className="text-xs text-slate-500">{p.packSize || p.unit}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.suppliers?.length > 0 && (
                  <div>
                    <h2 className="font-semibold text-slate-500 uppercase tracking-wider text-xs mb-3 mt-4">Suppliers</h2>
                    <div className="space-y-2">
                      {searchResults.suppliers.map(s => (
                        <Card key={s.id} onClick={() => navigate('/suppliers')}>
                          <CardContent className="p-3 flex items-center gap-3 cursor-pointer">
                            <div className="bg-slate-100 p-2 rounded-lg text-slate-500"><Users size={20} /></div>
                            <div>
                              <p className="font-semibold text-slate-900">{s.name}</p>
                              <p className="text-xs text-slate-500">{s.city}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.bills?.length > 0 && (
                  <div>
                    <h2 className="font-semibold text-slate-500 uppercase tracking-wider text-xs mb-3 mt-4">Recent Bills</h2>
                    <div className="space-y-2">
                      {searchResults.bills.map(b => (
                        <Card key={b.id} onClick={() => navigate(`/bill/${b.id}`)}>
                          <CardContent className="p-3 flex justify-between items-center cursor-pointer">
                            <div className="flex items-center gap-3">
                              <div className="bg-slate-100 p-2 rounded-lg text-slate-500"><ReceiptText size={20} /></div>
                              <div>
                                <p className="font-semibold text-slate-900">{b.supplier?.name}</p>
                                <p className="text-xs text-slate-500">{b.invoiceNumber || 'Draft'} • {formatDate(b.invoiceDate)}</p>
                              </div>
                            </div>
                            <p className="font-bold text-slate-900">₹{b.totalAmount.toLocaleString('en-IN')}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.products?.length === 0 && searchResults.suppliers?.length === 0 && searchResults.bills?.length === 0 && (
                  <div className="text-center py-10 opacity-60">
                    <p className="text-slate-500">No results found for "{searchQuery}"</p>
                  </div>
                )}
              </>
            ) : null}
          </div>
        ) : (
          /* Default Dashboard State */
          <>
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900 mb-3">Quick Actions</h2>
              <Button fullWidth onClick={() => navigate('/bills/new')} className="bg-accent/10 text-accent hover:bg-accent/20 border-none shadow-none">
                <Plus size={18} className="mr-2" /> New Purchase Bill
              </Button>
            </div>

            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-slate-900">Recent Bills</h2>
              <span className="text-sm text-accent font-medium cursor-pointer" onClick={() => navigate('/bills')}>View All</span>
            </div>

            <div className="space-y-3">
              {recentBills.length > 0 ? (
                recentBills.map(bill => (
                  <Card key={bill.id} onClick={() => navigate(`/bill/${bill.id}`)}>
                    <CardContent className="flex justify-between items-center p-4 cursor-pointer">
                      <div>
                        <p className="font-semibold text-slate-900">{bill.supplier?.name}</p>
                        <p className="text-sm text-slate-500">{bill.invoiceNumber || 'Draft'} • {formatDate(bill.invoiceDate)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900">₹{bill.totalAmount.toLocaleString('en-IN')}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-center text-sm text-slate-500 py-4">No recent bills found.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
