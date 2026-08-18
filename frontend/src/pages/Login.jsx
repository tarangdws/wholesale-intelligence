import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please enter both email and password');
    
    setLoading(true);
    try {
      const data = await authApi.login({ email, password });
      login(data);
      toast.success('Logged in successfully');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-6">
      <div className="w-full max-w-sm mx-auto text-center mb-8">
        <div className="flex justify-center mb-6">
          <Logo className="w-20 h-20" />
        </div>
        <h1 className="text-3xl font-bold font-display text-slate-900 mb-2">Welcome Back</h1>
        <p className="text-slate-500">Sign in to manage your wholesale business.</p>
      </div>
      
      <div className="w-full max-w-sm mx-auto">
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Email Address</label>
            <Input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@radhetraders.com"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Password</label>
            <Input 
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            <Button type="submit" fullWidth loading={loading}>Sign In</Button>
          </div>
        </form>
        
        <p className="text-center text-slate-500 text-sm mt-8">
          Don't have an account? <Link to="/register" className="text-accent font-semibold">Register</Link>
        </p>
      </div>
    </div>
  );
}
