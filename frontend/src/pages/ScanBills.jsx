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
      setScanResult(result);
      toast.success(`${result.documents.length} bills detected!`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to process bills. Please ensure the images are clear.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!scanResult) return;
    setConfirming(true);
    try {
      await purchaseBillApi.confirmScanImport(scanResult.scanImportId, scanResult.documents);
      toast.success('Bills saved successfully!');
      navigate('/bills');
    } catch (error) {
      console.error(error);
      toast.error('Failed to save bills to database.');
    } finally {
      setConfirming(false);
    }
  };

  const handleRemoveDocument = (index) => {
    const updatedDocs = scanResult.documents.filter((_, i) => i !== index);
    setScanResult({ ...scanResult, documents: updatedDocs });
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen bg-slate-50">
        <Header title="Scanning Bills" />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Analyzing your bills...</h2>
          <p className="text-slate-500">Extracting suppliers, products, and prices using AI.</p>
        </div>
      </div>
    );
  }

  if (scanResult) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50 pb-24">
        <Header title="Review Scan Results" />
        <div className="p-4 space-y-4">
          <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
            <div>
              <p className="font-semibold">Scan Complete</p>
              <p className="text-sm text-green-600">{scanResult.documents.length} Bills Detected</p>
            </div>
          </div>

          {scanResult.documents.map((doc, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
              <button 
                onClick={() => handleRemoveDocument(index)}
                className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
              >
                <XCircle size={20} />
              </button>
              
              <div className="p-5 border-b border-slate-100">
                <div className="flex items-center gap-3 mb-1">
                  <FileText className="text-accent w-5 h-5" />
                  <h3 className="font-bold text-slate-900">{doc.supplier?.name || 'Unknown Supplier'}</h3>
                </div>
                <p className="text-sm text-slate-500 pl-8">Invoice: {doc.invoice?.invoiceNumber || 'N/A'}</p>
              </div>
              
              <div className="px-5 py-3 bg-slate-50 flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">{doc.items?.length || 0} Products</span>
                <span className="font-bold text-slate-900">₹{doc.summary?.grandTotal || 0}</span>
              </div>
            </div>
          ))}

          {scanResult.documents.length > 0 ? (
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-50">
              <div className="max-w-md mx-auto">
                <Button fullWidth onClick={handleConfirm} loading={confirming}>
                  Confirm & Save All
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-slate-500 mb-4">No bills left to process.</p>
              <Button variant="outline" onClick={() => setScanResult(null)}>Scan Again</Button>
            </div>
          )}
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
