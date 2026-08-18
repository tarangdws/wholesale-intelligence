import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Plus, Search, Package, ArrowUpDown } from 'lucide-react';
import { productApi } from '../services/api';

import toast from 'react-hot-toast';

export function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('latest_added');
  const [loading, setLoading] = useState(true);
  
  // Add Product State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', unit: '', packSize: '' });
  const [adding, setAdding] = useState(false);

  const fetchProducts = async () => {
    try {
      const data = await productApi.getAll({ search, sortBy });
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, sortBy]);

  const handleAddProduct = async () => {
    if (!newProduct.name) {
      toast.error('Product name is required');
      return;
    }
    setAdding(true);
    try {
      await productApi.create(newProduct);
      setShowAddForm(false);
      setNewProduct({ name: '', unit: '', packSize: '' });
      toast.success('Product added successfully');
      fetchProducts();
    } catch (error) {
      console.error(error);
      toast.error('Failed to add product');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      <Header 
        title="Products" 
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
        <div className="flex gap-2 items-center">
          <div className="flex-1">
            <Input 
              icon={Search} 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="relative w-14 h-14 flex-shrink-0">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              title="Sort products"
            >
              <option value="latest_added">Latest Added</option>
              <option value="latest_searched">Last Searched</option>
              <option value="most_searched">Most Searched</option>
              <option value="alpha_asc">Alphabetical (A-Z)</option>
              <option value="alpha_desc">Alphabetical (Z-A)</option>
            </select>
            <div className="absolute inset-0 bg-white rounded-2xl border-2 border-slate-200 flex items-center justify-center text-slate-500 pointer-events-none transition-colors">
              <ArrowUpDown size={20} className={sortBy !== 'latest_added' ? 'text-accent' : ''} />
            </div>
          </div>
        </div>
        
        {loading ? (
          <p className="text-center text-slate-500 py-10">Loading products...</p>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Package size={32} />
            </div>
            <h3 className="font-semibold text-slate-900 text-lg mb-1">No products found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your search or add a new product.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((product) => (
              <Card key={product.id} onClick={() => navigate(`/product/${product.id}`)}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-slate-900">{product.name}</h3>
                    <p className="text-sm text-slate-500">{product.packSize || product.unit} • {product.category?.name || 'Uncategorized'}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Product Bottom Sheet Modal */}
      {showAddForm && (
        <>
          <div 
            className="fixed inset-0 bg-slate-900/40 z-40" 
            onClick={() => setShowAddForm(false)}
          ></div>
          <div className="fixed bottom-16 left-0 right-0 bg-white rounded-t-3xl z-50 p-6 shadow-[0_-8px_30px_rgb(0,0,0,0.12)] animate-in slide-in-from-bottom max-w-md mx-auto">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6"></div>
            <h2 className="text-xl font-bold font-display text-slate-900 mb-6">New Product</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Product Name *</label>
                <input 
                  type="text"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  placeholder="e.g. Tata Salt"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Pack Size</label>
                  <input 
                    type="text"
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                    placeholder="e.g. 1kg"
                    value={newProduct.packSize}
                    onChange={(e) => setNewProduct({...newProduct, packSize: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Unit</label>
                  <select 
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                    value={newProduct.unit}
                    onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                  >
                    <option value="">Select...</option>
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="L">L</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs</option>
                    <option value="box">box</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <Button variant="outline" fullWidth onClick={() => setShowAddForm(false)}>Cancel</Button>
                <Button fullWidth onClick={handleAddProduct} loading={adding}>Save Product</Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
