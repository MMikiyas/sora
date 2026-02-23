
import React, { useState, useEffect } from 'react';
import { Job, JobPhase, JobStatus, JobDocument } from '../types';

interface OrderIntakeProps {
  onCreateJob: (job: Job) => void;
  onUpdateJobStatus?: (id: string, updates: Partial<Job>) => void;
  jobs: Job[];
}

const OrderIntake: React.FC<OrderIntakeProps> = ({ onCreateJob, onUpdateJobStatus, jobs }) => {
  const [isDispatching, setIsDispatching] = useState(false);
  const [lastGeneratedJob, setLastGeneratedJob] = useState<Job | null>(null);
  
  const [formData, setFormData] = useState({
    customerName: '',
    productType: '',
    quantity: 1000,
    unitPrice: 0,
    price: 0,
    paperStock: '300gsm C2S',
    length: 0,
    width: 0,
    height: 0,
    dimensionUnit: 'mm',
    colors: '',
    deadline: '',
    sendToFinance: true,
  });

  // Automatically calculate total price when quantity or unit price changes
  useEffect(() => {
    const calculatedTotal = formData.quantity * formData.unitPrice;
    setFormData(prev => ({ ...prev, price: calculatedTotal }));
  }, [formData.quantity, formData.unitPrice]);

  // Filter jobs to identify those still in the quote stage
  const recentQuotes = jobs.filter(j => j.status === JobStatus.QUOTE);

  const generateAttachments = (jobId: string): JobDocument[] => {
    const now = new Date().toISOString();
    return [
      { id: `DOC-DSG-${jobId}`, type: 'Studio', targetDept: 'Graphic Design', generatedAt: now },
      { id: `DOC-TL-${jobId}`, type: 'Tooling', targetDept: 'Plate & Die Tech', generatedAt: now },
      { id: `DOC-PRD-${jobId}`, type: 'Production', targetDept: 'Machine Ops', generatedAt: now },
      { id: `DOC-FIN-${jobId}`, type: 'Finance', targetDept: 'Finance', generatedAt: now },
    ];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDispatching(true);
    
    const jobId = `JOB-${Math.floor(1000 + Math.random() * 9000)}`;
    const docs = generateAttachments(jobId);

    const newJob: Job = {
      id: jobId,
      customerName: formData.customerName,
      productType: formData.productType,
      quantity: formData.quantity,
      unitPrice: formData.unitPrice,
      price: formData.price,
      depositPaid: 0,
      finalPaid: 0,
      phase: formData.sendToFinance ? JobPhase.PHASE_2_FINANCE_GATE_1 : JobPhase.PHASE_1_ORDER_CREATION,
      status: formData.sendToFinance ? JobStatus.PENDING_DEPOSIT : JobStatus.QUOTE,
      createdAt: new Date().toISOString().split('T')[0],
      deadline: formData.deadline,
      specifications: {
        paperStock: formData.paperStock,
        colors: formData.colors.split(',').map(c => c.trim()).filter(c => c !== ''),
        finishing: [],
        dimensions: {
          length: formData.length,
          width: formData.width,
          height: formData.height,
          unit: formData.dimensionUnit
        }
      },
      documents: docs,
      notes: [],
      history: [{ 
        timestamp: new Date().toISOString(), 
        action: formData.sendToFinance ? 'Full Order Packet Dispatched' : 'Quote Packet Dispatched', 
        user: 'Sales Rep' 
      }],
    };

    setTimeout(() => {
      onCreateJob(newJob);
      setLastGeneratedJob(newJob);
      setIsDispatching(false);
      // Reset form
      setFormData({
        customerName: '', productType: '', quantity: 1000, unitPrice: 0, price: 0,
        paperStock: '300gsm C2S', length: 0, width: 0, height: 0,
        dimensionUnit: 'mm', colors: '', deadline: '', sendToFinance: true,
      });
    }, 1500);
  };

  const handleConvertToOrder = (job: Job) => {
    if (onUpdateJobStatus) {
      onUpdateJobStatus(job.id, {
        status: JobStatus.PENDING_DEPOSIT,
        phase: JobPhase.PHASE_2_FINANCE_GATE_1,
        documents: generateAttachments(job.id)
      });
      alert(`Job ${job.id} converted. Attachments generated for all departments.`);
    }
  };

  if (isDispatching) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-8 bg-black rounded-3xl text-white">
        <div className="relative">
           <div className="w-24 h-24 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
           <i className="fa-solid fa-paper-plane absolute inset-0 flex items-center justify-center text-2xl text-orange-500 animate-pulse"></i>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">Dispatching Job Packet</h2>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-2">Generating Technical Sheets for all Nodes...</p>
        </div>
        <div className="grid grid-cols-4 gap-4 w-full max-w-md">
           {['Design', 'Plates', 'Floor', 'Finance'].map((d, i) => (
             <div key={d} className="flex flex-col items-center opacity-50 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }}>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center mb-2">
                   <i className="fa-solid fa-file-export text-xs"></i>
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest">{d}</span>
             </div>
           ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {lastGeneratedJob && (
        <div className="bg-orange-500 p-6 rounded-2xl shadow-xl border-b-4 border-black animate-in fade-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-white font-black uppercase italic tracking-tighter">Transmission Successful: {lastGeneratedJob.id}</h3>
            <button onClick={() => setLastGeneratedJob(null)} className="text-white/50 hover:text-white"><i className="fa-solid fa-xmark"></i></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {lastGeneratedJob.documents?.map(doc => (
              <div key={doc.type} className="bg-black/10 backdrop-blur-sm p-3 rounded-xl border border-white/20 flex items-center space-x-3">
                 <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <i className={`fa-solid ${
                      doc.type === 'Studio' ? 'fa-pen-nib' : 
                      doc.type === 'Tooling' ? 'fa-layer-group' : 
                      doc.type === 'Production' ? 'fa-industry' : 'fa-vault'
                    } text-white text-xs`}></i>
                 </div>
                 <div>
                    <p className="text-[9px] font-black text-white/60 uppercase leading-none">{doc.targetDept}</p>
                    <p className="text-[10px] font-bold text-white uppercase">{doc.type} Ticket Sent</p>
                 </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-2 mb-6">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-file-circle-plus text-orange-600"></i>
            </div>
            <h2 className="text-2xl font-black italic tracking-tight uppercase">INTAKE CONSOLE</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Company Name</label>
                <input 
                  type="text" required
                  value={formData.customerName}
                  onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                  placeholder="Enter client company name"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-orange-500 outline-none transition" 
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Product Category</label>
                <select 
                  required
                  value={formData.productType}
                  onChange={(e) => setFormData({...formData, productType: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-orange-500 outline-none"
                >
                  <option value="">Select Category</option>
                  <option value="Mono Carton">Mono Carton</option>
                  <option value="Corrugated Box">Corrugated Box</option>
                  <option value="Rigid Box">Rigid Box</option>
                  <option value="Product Label">Product Label</option>
                  <option value="Paper Bag">Paper Bag</option>
                  <option value="Other Packaging">Other Packaging</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Order Quantity</label>
                <input 
                  type="number" required
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-orange-500 outline-none font-mono" 
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Paper Stock</label>
                <input 
                  type="text" required
                  placeholder="e.g. 350gsm Duplex"
                  value={formData.paperStock}
                  onChange={(e) => setFormData({...formData, paperStock: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-orange-500 outline-none" 
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Colors</label>
                <input 
                  type="text" required
                  placeholder="CMYK, Pantone 021, etc."
                  value={formData.colors}
                  onChange={(e) => setFormData({...formData, colors: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-orange-500 outline-none" 
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Measurements (L x W x H)</label>
                <div className="grid grid-cols-4 gap-2">
                   <input type="number" placeholder="L" required value={formData.length} onChange={(e) => setFormData({...formData, length: parseFloat(e.target.value) || 0})} className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-bold text-center focus:ring-2 focus:ring-orange-500 outline-none" />
                   <input type="number" placeholder="W" required value={formData.width} onChange={(e) => setFormData({...formData, width: parseFloat(e.target.value) || 0})} className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-bold text-center focus:ring-2 focus:ring-orange-500 outline-none" />
                   <input type="number" placeholder="H" required value={formData.height} onChange={(e) => setFormData({...formData, height: parseFloat(e.target.value) || 0})} className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-sm font-bold text-center focus:ring-2 focus:ring-orange-500 outline-none" />
                   <select value={formData.dimensionUnit} onChange={(e) => setFormData({...formData, dimensionUnit: e.target.value})} className="bg-black text-white rounded-xl p-3.5 text-[10px] font-black uppercase tracking-widest text-center outline-none">
                      <option value="mm">mm</option>
                      <option value="cm">cm</option>
                      <option value="inch">in</option>
                   </select>
                </div>
              </div>

              <div className="col-span-2 p-5 bg-orange-50/50 border border-orange-100 rounded-2xl">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Pricing Control (ETB)</label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                     <input type="checkbox" checked={formData.sendToFinance} onChange={(e) => setFormData({...formData, sendToFinance: e.target.checked})} className="accent-orange-500" />
                     <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Bypass Quote</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Unit Price</label>
                    <div className="relative">
                       <span className="absolute left-3 top-3.5 text-gray-400 font-bold text-[10px]">ETB</span>
                       <input 
                         type="number" required 
                         value={formData.unitPrice} 
                         onChange={(e) => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})} 
                         className="w-full bg-white border border-gray-200 rounded-xl p-3 pl-10 text-sm font-black focus:ring-2 focus:ring-orange-500 outline-none" 
                       />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Total Order Price</label>
                    <div className="relative">
                       <span className="absolute left-3 top-3.5 text-gray-400 font-bold text-[10px]">ETB</span>
                       <input 
                         type="number" readOnly
                         value={formData.price} 
                         className="w-full bg-gray-100 border border-orange-200 rounded-xl p-3 pl-10 text-sm font-black text-orange-600 outline-none cursor-not-allowed" 
                       />
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-orange-100 flex justify-between items-center">
                   <div className="text-left">
                     <p className="text-[9px] text-orange-400 font-black uppercase tracking-tighter">Min. Deposit (50%)</p>
                     <p className="text-xl font-black text-orange-600">{(formData.price / 2).toLocaleString()}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-[9px] text-gray-400 font-black uppercase">Tax Included</p>
                     <p className="text-[10px] font-bold text-gray-600">Calculated based on unit price</p>
                   </div>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-black text-white py-4 rounded-2xl font-black hover:bg-gray-900 transition shadow-xl shadow-gray-200 flex items-center justify-center space-x-3 group uppercase tracking-widest text-xs">
              <i className="fa-solid fa-paper-plane group-hover:translate-x-1 group-hover:-translate-y-1 transition"></i>
              <span>FINALIZE & DISPATCH ATTACHMENTS</span>
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-950 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden group">
             <div className="relative z-10">
                <h3 className="font-black text-xl mb-1 flex items-center tracking-tight italic">ATTACHMENT LOG</h3>
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-6">Real-time departmental routing</p>
                <div className="space-y-3">
                   {jobs.filter(j => j.documents).slice(-3).map(j => (
                     <div key={j.id} className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                        <div>
                          <p className="text-[9px] font-black text-orange-500 uppercase tracking-widest">{j.id}</p>
                          <p className="text-xs font-bold text-white uppercase">{j.customerName}</p>
                        </div>
                        <div className="flex -space-x-2">
                           {j.documents?.map((d, i) => (
                             <div key={i} title={d.targetDept} className="w-6 h-6 rounded-full bg-gray-800 border border-black flex items-center justify-center text-[8px] font-black text-white">
                                {d.type.charAt(0)}
                             </div>
                           ))}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
             <i className="fa-solid fa-folder-tree absolute bottom-[-40px] right-[-30px] text-9xl text-white opacity-[0.03] rotate-6 pointer-events-none"></i>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
             <div className="flex items-center justify-between mb-6">
               <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest">Pending Quotes</h3>
               <span className="bg-orange-500 text-white text-[9px] px-2 py-0.5 rounded-full font-black uppercase">{recentQuotes.length} Drafts</span>
             </div>
             <div className="space-y-3">
               {recentQuotes.length === 0 ? (
                 <div className="py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No quotations pending</p>
                 </div>
               ) : (
                 recentQuotes.map(j => (
                  <div key={j.id} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-orange-50 rounded-2xl border border-transparent hover:border-orange-200 transition group">
                     <div className="flex items-center space-x-4">
                       <div className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center text-black font-black text-sm shadow-sm group-hover:bg-black group-hover:text-orange-500 transition">{j.customerName.charAt(0)}</div>
                       <div>
                         <p className="text-sm font-black text-gray-900 leading-none">{j.customerName}</p>
                         <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tight mt-1">{j.id}</p>
                       </div>
                     </div>
                     <button onClick={() => handleConvertToOrder(j)} className="w-10 h-10 rounded-xl bg-white border text-gray-400 flex items-center justify-center hover:bg-black hover:text-orange-500 hover:border-black transition shadow-sm">
                       <i className="fa-solid fa-bolt-lightning text-xs"></i>
                     </button>
                  </div>
                ))
               )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderIntake;
