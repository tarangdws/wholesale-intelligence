import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import { Eye, EyeOff, ChevronRight, ChevronLeft, Building2, User } from 'lucide-react';
import toast from 'react-hot-toast';

export function Register() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    businessName: '',
    address: '',
    gstin: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleNext = () => {
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.password || !formData.phone) {
        return toast.error('Please fill in all personal details');
      }
      setStep(2);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (step !== 2) return;
    
    if (!formData.businessName) {
      return toast.error('Business Name is required');
    }
    
    setLoading(true);
    try {
      await authApi.register(formData);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-6 py-12">
      <div className="w-full max-w-sm mx-auto text-center mb-8">
        <div className="flex justify-center mb-6">
          <Logo className="w-16 h-16" />
        </div>
        <h1 className="text-3xl font-bold font-display text-slate-900 mb-2">Create Account</h1>
        <p className="text-slate-500">
          {step === 1 && "Step 1 of 2: Personal Details"}
          {step === 2 && "Step 2 of 2: Business Profile"}
        </p>
      </div>
      
      <div className="w-full max-w-sm mx-auto">
        <form onSubmit={handleRegister} className="space-y-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                  <User size={20} />
                </div>
                <h2 className="font-semibold text-slate-900">Your Info</h2>
              </div>
              
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Your Name</label>
                <Input 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Rahul Sharma"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Email Address</label>
                <Input 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="rahul@example.com"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Phone Number</label>
                <Input 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="+91 9876543210"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Password</label>
                <Input 
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                  rightElement={
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  }
                />
              </div>
              
              <div className="pt-4">
                <Button type="button" fullWidth onClick={handleNext}>
                  Next Step <ChevronRight size={18} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2 bg-accent/10 text-accent rounded-lg">
                  <Building2 size={20} />
                </div>
                <h2 className="font-semibold text-slate-900">Shop Details</h2>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Business Name *</label>
                <Input 
                  value={formData.businessName}
                  onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                  placeholder="e.g. Radhe Traders"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">GSTIN (Optional)</label>
                <Input 
                  value={formData.gstin}
                  onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                  placeholder="e.g. 22AAAAA0000A1Z5"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Business Address (Optional)</label>
                <Input 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  placeholder="e.g. 123 Main Market, City"
                />
              </div>
              
              <div className="pt-4 flex gap-3">
                <Button type="button" variant="secondary" onClick={() => setStep(1)} className="px-4">
                  <ChevronLeft size={18} />
                </Button>
                <Button type="submit" fullWidth loading={loading}>
                  Complete Setup
                </Button>
              </div>
            </div>
          )}

        </form>
        
        <p className="text-center text-slate-500 text-sm mt-8">
          Already have an account? <Link to="/login" className="text-accent font-semibold">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
