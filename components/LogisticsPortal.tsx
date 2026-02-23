
import React, { useState } from 'react';
import { Job, JobStatus, JobPhase } from '../types';
import Logo from './Logo';

interface LogisticsPortalProps {
  jobs: Job[];
  onUpdateStatus: (id: string, updates: Partial<Job>) => void;
}

const LogisticsPortal: React.FC<LogisticsPortalProps> = ({ jobs, onUpdateStatus }) => {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showLabelPreview, setShowLabelPreview] = useState(false);
  const [packingData, setPackingData] = useState({
    boxes: 1,
    weight: 0,
    carrier: 'Internal Fleet',
    waybill: ''
  });

  const logisticsQueue = jobs.filter(j => 
    j.status === JobStatus.READY_FOR_SHIPPING || 
    j.status === JobStatus.SHIPPED
  );

  const activeJob = jobs.find(j => j.id === selectedJobId);

  const handleDispatch = (job: Job) => {
    onUpdateStatus(job.id, {
      status: JobStatus.SHIPPED,
      phase: JobPhase.PHASE_8_SHIPPING,
      packingDetails: {
        totalBoxes: packingData.boxes,
        weightPerBox: packingData.weight / packingData.boxes,
        carrier: packingData.carrier,
        waybillNumber: packingData.waybill || `WPK-SHIP-${job.id}-${Math.floor(1000 + Math.random() * 9000)}`
      }
    });
    alert(`Batch ${job.id} dispatched via ${packingData.carrier}. Manifesto generated.`);
    setSelectedJobId(null);
  };

  const handlePrintLabel = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-black text-white p-10 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between border-b-8 border-orange-500">
        <div>
          <div className="flex items-center space-x-3 mb-2">
             <i className="fa-solid fa-box-open text-orange-500 text-3xl"></i>
             <h2 className="text-3xl font-black uppercase italic tracking-tighter">Dispatch & Logistics Node</h2>
          </div>
          <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Final Step: Packaging, Labeling & Deployment</p>
        </div>
        <div className="mt-6 md:mt-0 flex space-x-8">
           <div className="text-center">
              <p className="text-4xl font-black text-white">{logisticsQueue.filter(j => j.status === JobStatus.READY_FOR_SHIPPING).length}</p>
              <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Awaiting Packing</p>
           </div>
           <div className="text-center">
              <p className="text-4xl font-black text-orange-500">{logisticsQueue.filter(j => j.status === JobStatus.SHIPPED).length}</p>
              <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Shipped Today</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Logistics Queue */}
        <div className="lg:col-span-1 space-y-4">
           <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Deployment Queue</h3>
           <div className="space-y-3">
              {logisticsQueue.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-3xl border-2 border-dashed border-gray-100">
                  <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">Queue Empty</p>
                </div>
              ) : (
                logisticsQueue.map(job => (
                  <button 
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    className={`w-full text-left p-6 rounded-2xl border transition-all duration-300 flex items-center justify-between group ${
                      selectedJobId === job.id 
                        ? 'bg-orange-500 border-orange-500 text-white shadow-xl scale-[1.02]' 
                        : 'bg-white border-gray-100 text-gray-900 hover:border-black'
                    }`}
                  >
                     <div>
                        <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${
                          selectedJobId === job.id ? 'text-black' : 'text-gray-400'
                        }`}>{job.id}</p>
                        <p className="font-black text-sm uppercase truncate">{job.customerName}</p>
                        <p className={`text-[9px] font-bold uppercase mt-1 ${
                          selectedJobId === job.id ? 'text-white/70' : 'text-gray-500'
                        }`}>{job.productType} • {job.quantity.toLocaleString()} pcs</p>
                     </div>
                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                       job.status === JobStatus.SHIPPED ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                     }`}>
                        <i className={`fa-solid ${job.status === JobStatus.SHIPPED ? 'fa-truck-fast' : 'fa-box-archive'} text-xs`}></i>
                     </div>
                  </button>
                ))
              )}
           </div>
        </div>

        {/* Packing Station */}
        <div className="lg:col-span-2">
           {!activeJob ? (
             <div className="bg-gray-50 h-full min-h-[500px] rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center p-10">
                <i className="fa-solid fa-pallet text-gray-200 text-7xl mb-6"></i>
                <h4 className="text-xl font-black text-gray-400 uppercase tracking-tight italic">Waiting for Load Selection</h4>
             </div>
           ) : (
             <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-gray-950 p-8 text-white flex justify-between items-center">
                   <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center overflow-hidden border">
                         <Logo className="w-10 h-10" />
                      </div>
                      <div>
                         <h3 className="text-xl font-black uppercase italic tracking-tighter">{activeJob.customerName}</h3>
                         <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{activeJob.id}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[9px] font-black text-gray-500 uppercase">Packing Target</p>
                      <p className="text-xl font-black">{activeJob.quantity.toLocaleString()} Units</p>
                   </div>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                   {/* Logistics Controls */}
                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center">
                         <span className="w-1 h-3 bg-orange-500 mr-2 rounded-full"></span>
                         Cartonization & Weights
                      </h4>

                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-[8px] font-black text-gray-400 uppercase mb-2">Total Master Cartons</label>
                            <input 
                              type="number"
                              value={packingData.boxes}
                              onChange={(e) => setPackingData({...packingData, boxes: parseInt(e.target.value) || 1})}
                              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-black focus:ring-2 focus:ring-orange-500 outline-none" 
                            />
                         </div>
                         <div>
                            <label className="block text-[8px] font-black text-gray-400 uppercase mb-2">Total Weight (KG)</label>
                            <input 
                              type="number"
                              value={packingData.weight}
                              onChange={(e) => setPackingData({...packingData, weight: parseFloat(e.target.value) || 0})}
                              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-black focus:ring-2 focus:ring-orange-500 outline-none font-mono" 
                            />
                         </div>
                      </div>

                      <div className="space-y-4">
                         <label className="block text-[8px] font-black text-gray-400 uppercase mb-2">Carrier / Dispatch Partner</label>
                         <select 
                            value={packingData.carrier}
                            onChange={(e) => setPackingData({...packingData, carrier: e.target.value})}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-orange-500"
                         >
                            <option>Internal WEPACK Fleet</option>
                            <option>DHL Express</option>
                            <option>Local Courier Node</option>
                            <option>Client Pickup (Will-Call)</option>
                         </select>
                      </div>

                      <div className="pt-6 border-t border-gray-100 space-y-3">
                         <button 
                            disabled={activeJob.status === JobStatus.SHIPPED}
                            onClick={() => handleDispatch(activeJob)}
                            className="w-full bg-black text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
                         >
                            <i className="fa-solid fa-truck-ramp-box"></i>
                            <span>{activeJob.status === JobStatus.SHIPPED ? 'Dispatched Successfully' : 'Confirm & Dispatch Load'}</span>
                         </button>
                         <button 
                           onClick={() => setShowLabelPreview(true)}
                           className="w-full bg-orange-50 text-orange-600 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-orange-100 transition flex items-center justify-center space-x-2"
                         >
                            <i className="fa-solid fa-barcode"></i>
                            <span>Generate Shipping Label</span>
                         </button>
                      </div>
                   </div>

                   {/* Digital Packing List */}
                   <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 text-center">Packing Specification</h4>
                      <div className="space-y-4">
                         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                            <span className="text-[9px] font-black text-gray-400 uppercase">Item Type</span>
                            <span className="text-xs font-black uppercase">{activeJob.productType}</span>
                         </div>
                         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                            <span className="text-[9px] font-black text-gray-400 uppercase">Carton Weight (Est)</span>
                            <span className="text-xs font-black uppercase">{(packingData.weight / (packingData.boxes || 1)).toFixed(2)} KG</span>
                         </div>
                         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                            <span className="text-[9px] font-black text-gray-400 uppercase">Volume per Unit</span>
                            <span className="text-xs font-black uppercase">
                               {activeJob.specifications.dimensions?.length}x{activeJob.specifications.dimensions?.width}x{activeJob.specifications.dimensions?.height}
                            </span>
                         </div>
                         <div className="mt-6 p-4 bg-orange-500 rounded-2xl text-white">
                            <p className="text-[8px] font-black uppercase mb-1 opacity-70">Logistics Instructions</p>
                            <p className="text-[10px] font-bold leading-relaxed tracking-tight">
                               Handle with care. All items QC-Certified. Stack height: 4 Master Cartons max. Protect from high humidity during transit.
                            </p>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
           )}
        </div>
      </div>

      {/* SHIPPING LABEL MODAL */}
      {showLabelPreview && activeJob && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
             {/* Preview Controls */}
             <div className="bg-gray-900 p-6 flex justify-between items-center print:hidden">
                <div className="flex items-center space-x-3 text-white">
                   <i className="fa-solid fa-barcode text-orange-500 text-xl"></i>
                   <h4 className="font-black text-xs uppercase tracking-widest">Master Shipping Label</h4>
                </div>
                <div className="flex space-x-2">
                   <button 
                    onClick={handlePrintLabel}
                    className="bg-orange-500 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition"
                   >
                     Print Label
                   </button>
                   <button 
                    onClick={() => setShowLabelPreview(false)}
                    className="bg-white/10 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition"
                   >
                     Close
                   </button>
                </div>
             </div>

             {/* The Label Document */}
             <div className="p-10 bg-white" id="shipping-label">
                <div className="border-4 border-black p-4 space-y-4 font-mono uppercase">
                   <div className="flex justify-between items-start border-b-2 border-black pb-4">
                      <div className="flex items-center space-x-2">
                         <Logo className="w-12 h-12" />
                         <div>
                            <h2 className="text-2xl font-black italic tracking-tighter leading-none">WEPACK</h2>
                            <p className="text-[8px] font-black">Industrial Printing & Packaging</p>
                         </div>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-black">Ship Date: {new Date().toLocaleDateString()}</p>
                         <p className="text-[10px] font-black">Ref: {activeJob.id}</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4 text-[10px]">
                      <div className="border-r-2 border-black pr-4 py-2">
                         <p className="font-black border-b border-black mb-2 tracking-widest">From:</p>
                         <p className="font-bold">WEPACK FACTORY HUB</p>
                         <p>Operations Node A-12</p>
                         <p>Industrial Zone, Phase II</p>
                         <p>HQ-251-PRINT</p>
                      </div>
                      <div className="py-2 pl-2">
                         <p className="font-black border-b border-black mb-2 tracking-widest">Ship To:</p>
                         <p className="font-bold text-lg">{activeJob.customerName}</p>
                         <p className="font-bold">CONSIGNEE RECEPTION</p>
                         <p>Product: {activeJob.productType}</p>
                      </div>
                   </div>

                   <div className="border-y-4 border-black py-4 text-center">
                      <p className="text-[8px] font-black mb-2 tracking-widest">Routing Barcode</p>
                      <div className="flex justify-center space-x-1 h-16 bg-gray-50 items-end px-4">
                         {[...Array(24)].map((_, i) => (
                           <div key={i} className="bg-black" style={{ width: `${Math.random() * 4 + 1}px`, height: `${40 + Math.random() * 40}%` }}></div>
                         ))}
                      </div>
                      <p className="text-xs font-black mt-2 tracking-[0.4em]">{activeJob.id}-9920-WPK</p>
                   </div>

                   <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-black pt-2">
                      <div className="border-2 border-black p-2">
                         <p>Box No.</p>
                         <p className="text-xl">1 / {packingData.boxes}</p>
                      </div>
                      <div className="border-2 border-black p-2">
                         <p>Weight (KG)</p>
                         <p className="text-xl">{(packingData.weight / packingData.boxes).toFixed(1)}</p>
                      </div>
                      <div className="border-2 border-black p-2">
                         <p>Handling</p>
                         <p className="text-[7px] mt-1 tracking-widest">QC GRADE A+ PASS</p>
                      </div>
                   </div>

                   <div className="pt-4 flex justify-between items-center">
                      <div className="w-16 h-16 border-2 border-black flex items-center justify-center bg-gray-50">
                         <i className="fa-solid fa-qrcode text-3xl"></i>
                      </div>
                      <div className="text-right flex-1 pl-4">
                         <p className="text-[7px] font-bold tracking-tight">Authenticated by WEPACK Industrial Systems</p>
                         <p className="text-[7px] font-bold tracking-tight">Tracking: {packingData.waybill || 'AUTO-GEN'}</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogisticsPortal;
