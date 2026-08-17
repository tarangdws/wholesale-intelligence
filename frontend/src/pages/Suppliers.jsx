import React, { useState, useEffect } from 'react';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Plus, Search, Users } from 'lucide-react';
import { supplierApi } from '../services/api';

import toast from 'react-hot-toast';

export function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add Supplier State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: '', phone: '', city: '' });
  const [adding, setAdding] = useState(false);

  const fetchSuppliers = async () => {
    try {
      const data = await supplierApi.getAll({ search });
      setSuppliers(data.suppliers);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSuppliers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleAddSupplier = async () => {
    if (!newSupplier.name) {
      toast.error('Supplier name is required');
      return;
    }
    setAdding(true);
    try {
      await supplierApi.create(newSupplier);
      setShowAddForm(false);
      setNewSupplier({ name: '', phone: '', city: '' });
      toast.success('Supplier added successfully');
      fetchSuppliers();
    } catch (error) {
      console.error(error);
      toast.error('Failed to add supplier');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      <Header 
        title="Suppliers" 
        action={
          <button 
            onClick={() => setShowAddForm(true)}
            className="text-accent flex items-center gap-1 font-medium bg-accent/10 px-3 py-1.5 rounded-full text-sm"
          >
            <Plus size={16} /> Add
          </button>
        } 
      />
      <div className="p-4 space-y-4">
        <Input 
          icon={Search} 
          placeholder="Search suppliers..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        {loading ? (
          <p className="text-center text-slate-500 py-10">Loading suppliers...</p>
        ) : suppliers.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Users size={32} />
            </div>
            <h3 className="font-semibold text-slate-900 text-lg mb-1">No suppliers found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your search or add a new supplier.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {suppliers.map((supplier) => (
              <Card key={supplier.id}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-slate-900">{supplier.name}</h3>
                    <p className="text-sm text-slate-500">{supplier.city || 'No city'} {supplier.phone ? `• ${supplier.phone}` : ''}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Supplier Bottom Sheet Modal */}
      {showAddForm && (
        <>
          <div 
            className="fixed inset-0 bg-slate-900/40 z-40" 
            onClick={() => setShowAddForm(false)}
          ></div>
          <div className="fixed bottom-16 left-0 right-0 bg-white rounded-t-3xl z-50 p-6 shadow-[0_-8px_30px_rgb(0,0,0,0.12)] animate-in slide-in-from-bottom max-w-md mx-auto">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6"></div>
            <h2 className="text-xl font-bold font-display text-slate-900 mb-6">New Supplier</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Party Name *</label>
                <input 
                  type="text"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  placeholder="e.g. ABC Traders"
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier({...newSupplier, name: e.target.value})}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Phone Number</label>
                <input 
                  type="tel"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  placeholder="e.g. 9876543210"
                  value={newSupplier.phone}
                  onChange={(e) => setNewSupplier({...newSupplier, phone: e.target.value})}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">City</label>
                <input 
                  type="text"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  placeholder="e.g. Mumbai"
                  value={newSupplier.city}
                  onChange={(e) => setNewSupplier({...newSupplier, city: e.target.value})}
                />
              </div>

              <div className="pt-4 flex gap-3">
                <Button variant="outline" fullWidth onClick={() => setShowAddForm(false)}>Cancel</Button>
                <Button fullWidth onClick={handleAddSupplier} loading={adding}>Save Party</Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
