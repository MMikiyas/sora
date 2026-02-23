
import React, { useState, useRef } from 'react';
import { Job, JobStatus } from '../types';
import Logo from './Logo';

interface FinancePortalProps {
  jobs: Job[];
  onUpdateStatus: (id: string, updates: Partial<Job>) => void;
}

const FinancePortal: React.FC<FinancePortalProps> = ({ jobs, onUpdateStatus }) => {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showFinanceReport, setShowFinanceReport] = useState(false);
  const [reportType, setReportType] = useState<'PRO_FORMA' | 'CLEARANCE'>('PRO_FORMA');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);

  const pendingJobs = jobs.filter(j => 
    j.status === JobStatus.PENDING_DEPOSIT || 
    j.status === JobStatus.FINAL_PAYMENT_PENDING
  );

  const clearedJobs = jobs.filter(j => 
    j.status === JobStatus.READY_FOR_SHIPPING || 
    j.status === JobStatus.SHIPPED
  );

  const activeJob = jobs.find(j => j.id === selectedJobId);

  const calculateInvoice = (price: number) => {
    const vatRate = 0.15;
    const vatAmount = price * vatRate;
    const total = price + vatAmount;
    const depositRequired = total * 0.5;
    return { subtotal: price, vatAmount, total, depositRequired };
  };

  const handleVerifyPayment = (job: Job) => {
    const { total, depositRequired } = calculateInvoice(job.price);
    
    if (job.status === JobStatus.PENDING_DEPOSIT) {
      onUpdateStatus(job.id, { 
        status: JobStatus.DEPOSIT_CLEARED,
        depositPaid: depositRequired,
        history: [...(job.history || []), { timestamp: new Date().toISOString(), action: 'Initial Deposit Verified', user: 'Finance' }]
      });
      alert(`Initial deposit confirmed for ${job.id}. Releasing to Design Studio.`);
    } else if (job.status === JobStatus.FINAL_PAYMENT_PENDING) {
      onUpdateStatus(job.id, { 
        status: JobStatus.READY_FOR_SHIPPING,
        finalPaid: total - job.depositPaid,
        history: [...(job.history || []), { timestamp: new Date().toISOString(), action: 'Final Payment Approved - Ready for Packing', user: 'Finance' }]
      });
      alert(`Final balance confirmed for ${job.id}. Order released to Packing & Logistics.`);
      // Automatically show the clearance report after final payment
      setReportType('CLEARANCE');
      setSelectedJobId(job.id);
      setShowFinanceReport(true);
    }
  };

  const handleBankSlipUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeUploadId) {
      const fakeUrl = URL.createObjectURL(file);
      onUpdateStatus(activeUploadId, { bankSlipUrl: fakeUrl });
      alert("Bank slip attached successfully.");
      setActiveUploadId(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-10">
      {/* Dynamic Finance Header */}
      <div className="bg-black text-white p-10 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center justify-between border-l-8 border-orange-500 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-2">
             <i className="fa-solid fa-vault text-orange-500 text-3xl"></i>
             <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none">Financial Control Node</h2>
          </div>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">WEPACK Monetary Compliance System v4.1</p>
        </div>
        <div className="mt-6 md:mt-0 flex space-x-12 relative z-10">
           <div className="text-center">
              <p className="text-4xl font-black text-white">{pendingJobs.length}</p>
              <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Pending Gates</p>
           </div>
           <div className="w-px h-12 bg-gray-800 hidden md:block"></div>
           <div className="text-center">
              <p className="text-4xl font-black text-orange-500">{clearedJobs.length}</p>
              <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Cleared Batches</p>
           </div>
        </div>
        <i className="fa-solid fa-coins absolute right-[-20px] bottom-[-30px] text-9xl text-white/5 opacity-10 rotate-12 pointer-events-none"></i>
      </div>

      <input 
        type="file" 
        hidden 
        ref={fileInputRef} 
        onChange={handleBankSlipUpload} 
        accept="image/*" 
      />

      {/* Main Payment Queue */}
      <div className="space-y-6">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 flex items-center">
          <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
          Active Payment Gates
        </h3>
        <div className="grid grid-cols-1 gap-6">
          {pendingJobs.length === 0 ? (
            <div className="bg-white p-24 text-center rounded-3xl border-2 border-dashed border-gray-100">
              <i className="fa-solid fa-file-invoice-dollar text-gray-100 text-7xl mb-4"></i>
              <p className="text-gray-300 font-black uppercase tracking-widest text-xs italic">All monetary gates are currently cleared</p>
            </div>
          ) : (
            pendingJobs.map(job => {
              const { subtotal, vatAmount, total, depositRequired } = calculateInvoice(job.price);
              const isFinalPayment = job.status === JobStatus.FINAL_PAYMENT_PENDING;

              return (
                <div key={job.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden group hover:border-orange-500 transition duration-500">
                  <div className="p-8 lg:p-10 flex flex-col lg:flex-row gap-10">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-6">
                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm ${
                          isFinalPayment ? 'bg-orange-500 text-white' : 'bg-black text-orange-500'
                        }`}>
                          {isFinalPayment ? 'Final Balance Authorization' : 'Initial Deposit Gate'}
                        </span>
                        <span className="font-mono font-black text-gray-300 text-sm"># {job.id}</span>
                      </div>
                      <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tight italic">{job.customerName}</h3>
                      <p className="text-sm font-bold text-gray-500 uppercase tracking-tight mt-1">Batch: {job.productType} • Quantity: {job.quantity.toLocaleString()} Pcs</p>
                      
                      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-8 p-8 bg-gray-50 rounded-3xl border border-gray-100 group-hover:bg-white transition duration-500">
                        <div>
                          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Subtotal (Ex. VAT)</p>
                          <p className="text-xl font-black text-gray-900">ETB {subtotal.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-orange-500 font-black uppercase tracking-widest mb-1">VAT (15.0%)</p>
                          <p className="text-xl font-black text-orange-600">ETB {vatAmount.toLocaleString()}</p>
                        </div>
                        <div className="col-span-1 md:border-l md:pl-8">
                          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Total Contract</p>
                          <p className="text-xl font-black text-gray-900">ETB {total.toLocaleString()}</p>
                        </div>
                        <div className="col-span-1">
                          <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${isFinalPayment ? 'text-red-500' : 'text-blue-500'}`}>
                            {isFinalPayment ? 'Balance Due' : 'Initial Min.'}
                          </p>
                          <p className={`text-2xl font-black ${isFinalPayment ? 'text-red-600' : 'text-blue-600'}`}>
                            ETB {isFinalPayment ? (total - job.depositPaid).toLocaleString() : depositRequired.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="lg:w-80 flex flex-col justify-center space-y-4 shrink-0 bg-gray-50/50 p-6 rounded-3xl">
                      <button 
                        onClick={() => handleVerifyPayment(job)}
                        className="w-full bg-black text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition shadow-xl flex items-center justify-center space-x-3 group"
                      >
                        <i className="fa-solid fa-stamp group-hover:rotate-12 transition"></i>
                        <span>{isFinalPayment ? 'Approve Final Payment' : 'Verify Deposit'}</span>
                      </button>
                      
                      <button 
                        onClick={() => {
                          setActiveUploadId(job.id);
                          fileInputRef.current?.click();
                        }}
                        className="w-full bg-white border-2 border-dashed border-gray-200 text-gray-500 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:border-orange-500 hover:text-orange-500 transition flex items-center justify-center space-x-2"
                      >
                        <i className="fa-solid fa-cloud-arrow-up"></i>
                        <span>{job.bankSlipUrl ? 'Update Slip Evidence' : 'Attach Bank Slip'}</span>
                      </button>

                      <button 
                        onClick={() => {
                          setReportType('PRO_FORMA');
                          setSelectedJobId(job.id);
                          setShowFinanceReport(true);
                        }}
                        className="w-full bg-gray-900 text-gray-300 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition flex items-center justify-center space-x-2"
                      >
                        <i className="fa-solid fa-file-invoice"></i>
                        <span>Pro Forma Invoice</span>
                      </button>
                    </div>
                  </div>

                  {job.bankSlipUrl && (
                    <div className="px-10 pb-10 flex items-center space-x-6 border-t border-gray-50 pt-6">
                      <div className="w-24 h-24 rounded-2xl border-2 border-orange-500 overflow-hidden shadow-lg group relative cursor-pointer rotate-2">
                        <img src={job.bankSlipUrl} alt="Bank Slip" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                          <i className="fa-solid fa-magnifying-glass text-white text-sm"></i>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Payment Evidence Found</p>
                        <p className="text-sm font-black text-gray-900 uppercase">Authenticated Transaction Record</p>
                        <p className="text-xs text-gray-400 font-bold mt-1 uppercase italic tracking-widest">Checked by Finance AI</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Cleared / Completed Section */}
      <div className="space-y-6">
         <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 flex items-center">
            <i className="fa-solid fa-circle-check text-green-500 mr-2"></i>
            Cleared Orders & Financial Certificates
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clearedJobs.length === 0 ? (
               <div className="col-span-full py-16 bg-white border border-gray-100 rounded-3xl text-center">
                  <p className="text-[10px] font-black text-gray-300 uppercase">No orders have cleared the final gate yet</p>
               </div>
            ) : (
               clearedJobs.map(job => (
                  <div key={job.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:border-green-500 transition-all flex justify-between items-center group">
                     <div>
                        <p className="text-[9px] font-black text-green-600 uppercase">Order Cleared</p>
                        <h4 className="text-sm font-black text-gray-900 uppercase truncate max-w-[150px]">{job.customerName}</h4>
                        <p className="text-[10px] text-gray-400 font-mono mt-1">{job.id}</p>
                     </div>
                     <button 
                        onClick={() => {
                           setReportType('CLEARANCE');
                           setSelectedJobId(job.id);
                           setShowFinanceReport(true);
                        }}
                        className="w-12 h-12 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center hover:bg-black hover:text-orange-500 transition shadow-sm group-hover:scale-110"
                     >
                        <i className="fa-solid fa-certificate"></i>
                     </button>
                  </div>
               ))
            )}
         </div>
      </div>

      {/* FINANCE REPORT PDF OVERLAY */}
      {showFinanceReport && activeJob && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 print:p-0 print:bg-white overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden print:shadow-none print:rounded-none relative">
             {/* Preview Header */}
             <div className="bg-gray-950 p-8 flex justify-between items-center print:hidden border-b border-white/5">
                <div className="flex items-center space-x-4 text-white">
                   <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                      <i className={`fa-solid ${reportType === 'PRO_FORMA' ? 'fa-file-invoice-dollar' : 'fa-certificate'} text-white text-xl`}></i>
                   </div>
                   <div>
                      <h4 className="font-black text-xs uppercase tracking-[0.2em]">{reportType === 'PRO_FORMA' ? 'Pro Forma Invoice' : 'Finance Clearance Report'}</h4>
                      <p className="text-[9px] text-gray-500 font-black uppercase">Batch ID: {activeJob.id}</p>
                   </div>
                </div>
                <div className="flex space-x-3">
                   <button 
                    onClick={handlePrint}
                    className="bg-orange-500 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition shadow-xl flex items-center space-x-2"
                   >
                     <i className="fa-solid fa-print"></i>
                     <span>Print Document</span>
                   </button>
                   <button 
                    onClick={() => setShowFinanceReport(false)}
                    className="bg-white/10 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition flex items-center space-x-2"
                   >
                     <i className="fa-solid fa-xmark"></i>
                     <span>Close</span>
                   </button>
                </div>
             </div>

             {/* Document Body */}
             <div className="p-20 bg-white print:p-0 relative min-h-[1100px]">
                {/* Visual Watermark for Clearance */}
                {reportType === 'CLEARANCE' && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-12 opacity-[0.03] pointer-events-none select-none">
                    <p className="text-[180px] font-black uppercase border-[30px] border-green-600 text-green-600 p-20 rounded-[100px]">CLEARED</p>
                  </div>
                )}

                <div className="max-w-[850px] mx-auto space-y-14 relative z-10">
                   {/* Brand Header */}
                   <div className="flex justify-between items-start border-b-[6px] border-black pb-10">
                      <div className="flex items-center space-x-6">
                         <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl overflow-hidden border-2 border-gray-100">
                            <Logo className="w-16 h-16" />
                         </div>
                         <div>
                            <h1 className="text-4xl font-black tracking-tighter italic leading-none uppercase">WEPACK</h1>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mt-2">Printing & Packaging Solutions</p>
                         </div>
                      </div>
                      <div className="text-right">
                         <h2 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900 underline decoration-orange-500 decoration-4 underline-offset-8">
                            {reportType === 'PRO_FORMA' ? 'PRO FORMA INVOICE' : 'FINANCE CLEARANCE'}
                         </h2>
                         <p className="text-[11px] font-black text-orange-500 uppercase tracking-widest mt-6">Serial Ref: {activeJob.id}/WPK-2024</p>
                         <p className="text-[10px] font-bold text-gray-300 mt-2 uppercase tracking-widest">Official Audit Document</p>
                      </div>
                   </div>

                   {/* Ledger Info */}
                   <div className="grid grid-cols-2 gap-16 text-sm">
                      <div className="space-y-6">
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b pb-2">Consignee Billing Details</p>
                         <div className="space-y-1">
                            <p className="font-black text-2xl uppercase text-black leading-tight mb-2">{activeJob.customerName}</p>
                            <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tight">Product Category: {activeJob.productType}</p>
                            <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tight">Order Volume: {activeJob.quantity.toLocaleString()} Certified Units</p>
                            <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tight">Document Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                         </div>
                      </div>
                      <div className="space-y-6 text-right">
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b pb-2 text-right">Monetary Lifecycle Status</p>
                         <div>
                            <p className={`font-black text-2xl uppercase italic leading-tight ${reportType === 'CLEARANCE' ? 'text-green-600' : 'text-orange-600'}`}>
                               {reportType === 'PRO_FORMA' ? 'Awaiting Balance' : 'Full Payment Verified'}
                            </p>
                            <div className="mt-4 space-y-1">
                               <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tight">Deposit Cleared: ETB {activeJob.depositPaid.toLocaleString()}</p>
                               <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tight">Final Settlement: ETB {activeJob.finalPaid?.toLocaleString() || 'PENDING'}</p>
                               <div className="pt-2">
                                  <p className="text-[11px] text-black font-black uppercase tracking-tight">Balance Status: {reportType === 'CLEARANCE' ? 'CLEARED' : 'OUTSTANDING'}</p>
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Technical Specifications Section */}
                   <div className="border-l-[6px] border-orange-500 bg-gray-50 p-10 rounded-r-[40px] shadow-inner">
                      <h4 className="text-[11px] font-black text-orange-600 uppercase tracking-[0.2em] mb-6 flex items-center">
                        <i className="fa-solid fa-microchip mr-3"></i>
                        Technical Billing Matrix
                      </h4>
                      <div className="grid grid-cols-2 gap-x-16 gap-y-8">
                         <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Dimensions Logic (L x W x H)</p>
                            <p className="text-sm font-black text-gray-900 uppercase">
                               {activeJob.specifications.dimensions?.length} x {activeJob.specifications.dimensions?.width} x {activeJob.specifications.dimensions?.height} {activeJob.specifications.dimensions?.unit}
                            </p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Chromatic Process Map</p>
                            <p className="text-sm font-black text-gray-900 uppercase">
                               {activeJob.specifications.colors.length > 0 ? activeJob.specifications.colors.join(' • ') : 'STANDARD CMYK FLOW'}
                            </p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Contractual Unit Pricing</p>
                            <p className="text-sm font-black text-gray-900 uppercase italic">
                               ETB {activeJob.unitPrice?.toLocaleString() || (activeJob.price / activeJob.quantity).toLocaleString()} / UNIT CAP
                            </p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Substrate Foundation</p>
                            <p className="text-sm font-black text-gray-900 uppercase">{activeJob.specifications.paperStock}</p>
                         </div>
                      </div>
                   </div>

                   {/* Main Financial Ledger */}
                   <div className="bg-gray-950 p-12 rounded-[50px] shadow-2xl relative overflow-hidden">
                      <div className="relative z-10 space-y-6">
                         <div className="flex justify-between border-b border-white/10 pb-4">
                            <span className="text-[11px] font-black text-gray-500 uppercase tracking-widest">Operational Description</span>
                            <span className="text-[11px] font-black text-gray-500 uppercase tracking-widest">Asset Value (ETB)</span>
                         </div>
                         <div className="flex justify-between text-sm font-bold text-white">
                            <span className="uppercase tracking-tight">Industrial Production Run ({activeJob.productType})</span>
                            <span className="font-mono">{activeJob.price.toLocaleString()}</span>
                         </div>
                         <div className="flex justify-between text-sm font-bold text-orange-500">
                            <span className="uppercase tracking-tight">Government Statutory Levy (VAT 15%)</span>
                            <span className="font-mono">{calculateInvoice(activeJob.price).vatAmount.toLocaleString()}</span>
                         </div>
                         <div className="pt-8 border-t-2 border-white/20 flex justify-between items-end">
                            <div>
                               <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Total Contract Commitment</p>
                               <p className="text-4xl font-black text-white mt-2 tracking-tighter">ETB {calculateInvoice(activeJob.price).total.toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                               {reportType === 'CLEARANCE' ? (
                                 <div className="bg-green-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl rotate-[-2deg]">
                                    FULLY SETTLED
                                 </div>
                               ) : (
                                 <p className="text-[11px] text-orange-500 font-black uppercase tracking-widest italic">Deposit Verified</p>
                               )}
                            </div>
                         </div>
                      </div>
                      <i className="fa-solid fa-receipt absolute left-[-30px] bottom-[-20px] text-9xl text-white/5 opacity-5 rotate-12 pointer-events-none"></i>
                   </div>

                   {/* Certification Text for Logistics Release */}
                   {reportType === 'CLEARANCE' && (
                     <div className="p-10 bg-green-50/50 border-2 border-green-100 rounded-[40px] flex items-start space-x-6">
                        <div className="w-16 h-16 bg-green-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg">
                           <i className="fa-solid fa-truck-loading text-2xl"></i>
                        </div>
                        <div>
                           <h4 className="text-xs font-black text-green-700 uppercase tracking-widest mb-2">Logistics Dispatch Authorization</h4>
                           <p className="text-xs text-green-800 leading-relaxed font-bold uppercase tracking-tight">
                              The WEPACK Treasury Node hereby certifies that this order has cleared all monetary thresholds. 
                              The physical assets associated with Ref: {activeJob.id} are officially released for final packing, cartonization, 
                              and deployment to the consignee's logistics channel. No further financial gates remain active.
                           </p>
                        </div>
                     </div>
                   )}

                   {/* Footer Signature Node */}
                   <div className="pt-20 grid grid-cols-2 gap-32">
                      <div className="text-center">
                         <div className="h-px bg-gray-200 mb-6"></div>
                         <p className="text-[11px] font-black text-black uppercase tracking-[0.2em]">Chief Financial Comptroller</p>
                         <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase italic tracking-widest">E-Signature: WPK-AUD-{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                      </div>
                      <div className="text-center">
                         <div className="h-px bg-gray-200 mb-6"></div>
                         <p className="text-[11px] font-black text-black uppercase tracking-[0.2em]">Treasury Verification Seal</p>
                         <div className="mt-4 flex justify-center opacity-30">
                            <i className="fa-solid fa-shield-halved text-4xl text-black"></i>
                         </div>
                      </div>
                   </div>

                   {/* Compliance Footer */}
                   <div className="pt-20 border-t border-gray-100 flex justify-between items-center text-[9px] font-black text-gray-300 uppercase tracking-widest">
                      <p>© 2024 WEPACK INDUSTRIAL SYSTEMS. ALL RIGHTS RESERVED.</p>
                      <p>DOCUMENT TYPE: {reportType === 'PRO_FORMA' ? 'PF-INV' : 'FIN-CLR-01'}</p>
                   </div>
                </div>
             </div>

             {/* Bottom Exit UI (Non-Printing) */}
             <div className="sticky bottom-0 left-0 right-0 p-8 bg-white/80 backdrop-blur-sm border-t border-gray-100 flex justify-center print:hidden">
                <button 
                  onClick={() => setShowFinanceReport(false)}
                  className="bg-black text-white px-14 py-5 rounded-[25px] font-black text-xs uppercase tracking-[0.2em] hover:bg-orange-600 transition shadow-2xl flex items-center space-x-4 transform hover:scale-105 active:scale-95 duration-300"
                >
                   <i className="fa-solid fa-door-open text-orange-500"></i>
                   <span>Return to Command Console</span>
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancePortal;
