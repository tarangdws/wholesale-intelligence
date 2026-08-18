import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Button } from '../components/ui/Button';
import { Camera, Upload, FileText, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { purchaseBillApi } from '../services/api';
import toast from 'react-hot-toast';

export function ScanBills() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setLoading(true);
    try {
      const result = await purchaseBillApi.scanBills(files);
      toast.success(`${result.documents?.length || 0} bills detected and saved!`);
      navigate('/bills'); // go straight to bills list since it's processed in one transaction
    } catch (error) {
      console.error(error);
      toast.error('Failed to process bills. Please ensure the images are clear.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen bg-slate-50">
        <Header title="Scanning Bills" />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Analyzing and Saving your bills...</h2>
          <p className="text-slate-500">Extracting suppliers, products, predicting categories, and storing prices securely.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <Header title="Add Purchase" />
      <div className="flex-1 p-6 flex flex-col justify-center items-center text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Smart Bill Scanner</h2>
        <p className="text-slate-500 mb-10">Choose how you want to add your bills. You can capture multiple bills at once.</p>

        <div className="w-full space-y-4 max-w-sm">
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            multiple 
            className="hidden" 
            ref={cameraInputRef}
            onChange={handleFileChange} 
          />
          <Button 
            fullWidth 
            className="h-16 text-lg shadow-md"
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera className="mr-2 w-6 h-6" /> Take Photo
          </Button>

          <input 
            type="file" 
            accept="image/*,application/pdf" 
            multiple 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange} 
          />
          <Button 
            variant="outline" 
            fullWidth 
            className="h-16 text-lg bg-white"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 w-6 h-6 text-slate-600" /> Upload Bills
          </Button>
        </div>
      </div>
    </div>
  );
}
