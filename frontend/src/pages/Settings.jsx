import React, { useState } from 'react';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { settingsApi } from '../services/api';
import toast from 'react-hot-toast';
import { Building2, User } from 'lucide-react';

export function Settings() {
  const { user, login } = useAuth();
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });

  const [businessData, setBusinessData] = useState({
    name: user?.business?.name || '',
    address: user?.business?.address || '',
    gstin: user?.business?.gstin || ''
  });

  const [loading, setLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await settingsApi.updateProfile(profileData);
      toast.success('Profile updated');
      // In a real app we'd fetch me() and update auth context
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleBusinessUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', businessData.name);
      formData.append('address', businessData.address);
      formData.append('gstin', businessData.gstin);
      
      const updatedBusiness = await settingsApi.updateBusiness(formData);
      
      // Update AuthContext user.business
      login({ token: localStorage.getItem('token'), user: { ...user, business: updatedBusiness } });
      
      toast.success('Business settings updated');
    } catch (error) {
      toast.error('Failed to update business');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Settings" />
      <div className="p-4 space-y-6 mb-20">
        
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-accent/10 text-accent rounded-lg">
                <Building2 size={20} />
              </div>
              <h2 className="font-semibold text-slate-900">Business Profile</h2>
            </div>
            <form onSubmit={handleBusinessUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Business Name</label>
                <Input value={businessData.name} onChange={e => setBusinessData({...businessData, name: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">GSTIN</label>
                <Input value={businessData.gstin} onChange={e => setBusinessData({...businessData, gstin: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Address</label>
                <Input value={businessData.address} onChange={e => setBusinessData({...businessData, address: e.target.value})} />
              </div>
              <Button type="submit" fullWidth loading={loading}>Save Business Info</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                <User size={20} />
              </div>
              <h2 className="font-semibold text-slate-900">Personal Profile</h2>
            </div>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Your Name</label>
                <Input value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} />
              </div>
              <Button type="submit" variant="outline" fullWidth loading={loading}>Save Profile</Button>
            </form>
          </CardContent>
        </Card>


      </div>
    </div>
  );
}
