import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { settingsApi } from '../services/api';
import toast from 'react-hot-toast';
import { Building2, User, Trash2 } from 'lucide-react';

export function Settings() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  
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
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await settingsApi.deleteAccount();
      toast.success("Account deleted successfully");
      logout();
      navigate('/login');
    } catch (error) {
      toast.error("Failed to delete account");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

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
      const updatedBusiness = await settingsApi.updateBusiness(businessData);
      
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

        <Card className="border-red-100">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                <Trash2 size={20} />
              </div>
              <h2 className="font-semibold text-slate-900">Danger Zone</h2>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Once you delete your account, there is no going back. Please be certain. All your business data, products, and bills will be permanently deleted.
              </p>
              <Button 
                variant="outline" 
                className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 flex justify-center items-center"
                onClick={() => setShowDeleteModal(true)}
              >
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Account?</h3>
              <p className="text-slate-500 text-sm mb-6">
                Are you sure you want to delete your account? This action cannot be undone and will permanently delete all your business data.
              </p>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1" 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white flex justify-center items-center" 
                  onClick={handleDeleteAccount}
                  loading={isDeleting}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
