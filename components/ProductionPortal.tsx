
import React, { useState } from 'react';
import { Job, JobStatus, Machine } from '../types';
import { MOCK_MACHINES } from '../constants';

interface ProductionPortalProps {
  jobs: Job[];
  onUpdateStatus: (id: string, updates: Partial<Job>) => void;
}

interface ProductionSheetData {
  operatorName: string;
  date: string;
  papersReceived: boolean;
  startDate: string;
  estimatedHandover: string;
  endDate: string;
  alignmentAcceptable: boolean;
  colorAccuracy: boolean;
  colorReason: string;
  edgesClean: boolean; // Die-Cut & Cutting
  meetsSpecs: boolean; // Die-Cut & Cutting
  strongBonds: boolean; // Finishing
  noResidue: boolean; // Finishing
  hasDefects: boolean;
  wastageCount: number;
  netCount: number;
  overtimeRequired: boolean;
  overtimeHours: number;
  approvedForNextDept: boolean;
  performanceScale: number;
  comments: string;
}

const ProductionPortal: React.FC<ProductionPortalProps> = ({ jobs, onUpdateStatus }) => {
  const [machines, setMachines] = useState<Machine[]>(MOCK_MACHINES);
  const [editingOperatorId, setEditingOperatorId] = useState<string | null>(null);
  const [tempOperatorName, setTempOperatorName] = useState('');
  const [activeSheetMachineId, setActiveSheetMachineId] = useState<string | null>(null);
  
  const [sheetData, setSheetData] = useState<Record<string, ProductionSheetData>>({});

  const managerQueue = jobs.filter(j => 
    j.status === JobStatus.PLATES_MOLDS_READY || 
    j.status === JobStatus.PRODUCTION_COMPLETE 
  );
  
  const activeJobs = jobs.filter(j => j.status === JobStatus.SCHEDULED || j.status === JobStatus.IN_PRODUCTION);

  const handleUpdateOperator = (machineId: string) => {
    setMachines(prev => prev.map(m => m.id === machineId ? { ...m, assignedOperator: tempOperatorName } : m));
    setEditingOperatorId(null);
    setTempOperatorName('');
  };

  const handleAssignJobToMachine = (jobId: string, machineId: string) => {
    const machine = machines.find(m => m.id === machineId);
    setMachines(prev => prev.map(m => m.id === machineId ? { ...m, currentJobId: jobId, status: 'Running' } : m));
    onUpdateStatus(jobId, { status: JobStatus.IN_PRODUCTION });
    
    setSheetData(prev => ({
      ...prev,
      [machineId]: {
        operatorName: machine?.assignedOperator || '',
        date: new Date().toISOString().split('T')[0],
        papersReceived: true,
        startDate: new Date().toLocaleString(),
        estimatedHandover: '',
        endDate: '',
        alignmentAcceptable: true,
        colorAccuracy: true,
        colorReason: '',
        edgesClean: true,
        meetsSpecs: true,
        strongBonds: true,
        noResidue: true,
        hasDefects: false,
        wastageCount: 0,
        netCount: 0,
        overtimeRequired: false,
        overtimeHours: 0,
        approvedForNextDept: false,
        performanceScale: 100,
        comments: ''
      }
    }));
  };

  const handleCompleteMachineJob = (machineId: string) => {
    const machine = machines.find(m => m.id === machineId);
    if (machine && machine.currentJobId) {
      onUpdateStatus(machine.currentJobId, { status: JobStatus.PRODUCTION_COMPLETE });
      setMachines(prev => prev.map(m => m.id === machineId ? { ...m, currentJobId: undefined, status: 'Idle' } : m));
      setActiveSheetMachineId(null);
    }
  };

  const activeMachine = activeSheetMachineId ? machines.find(m => m.id === activeSheetMachineId) : null;
  const activeSheet = activeSheetMachineId ? sheetData[activeSheetMachineId] : null;
  
  const isOffset = activeMachine?.type === 'Offset';
  const isDieCut = activeMachine?.type === 'Die-Cut';
  const isFinishing = activeMachine?.type === 'Finishing';
  const isCutting = activeMachine?.type === 'Cutting';

  return (
    <div className="space-y-12 pb-20">
      {/* Header Info */}
      <div className="bg-black text-white p-10 rounded-[40px] shadow-2xl flex flex-col md:flex-row items-center justify-between border-l-[10px] border-orange-500 overflow-hidden relative">
         <div className="relative z-10">
            <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-2">Production Floor Control</h2>
            <p className="text-orange-500/70 text-xs font-black uppercase tracking-[0.3em]">Fleet Management & Operational Dispatch</p>
         </div>
         <div className="flex space-x-12 relative z-10 mt-8 md:mt-0">
            <div className="text-center">
               <p className="text-4xl font-black">{machines.filter(m => m.status === 'Running').length}</p>
               <p className="text-[10px] text-gray-500 font-black uppercase">Active Lines</p>
            </div>
            <div className="text-center">
               <p className="text-4xl font-black text-orange-500">{managerQueue.length}</p>
               <p className="text-[10px] text-gray-500 font-black uppercase">Available Jobs</p>
            </div>
         </div>
         <i className="fa-solid fa-industry absolute right-[-20px] bottom-[-20px] text-9xl text-white/5 rotate-12"></i>
      </div>

      {/* Machine Fleet Control Center */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
           <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center">
              <span className="w-2 h-4 bg-black mr-3 rounded-full"></span>
              Industrial Asset Fleet
           </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {machines.map(machine => (
            <div key={machine.id} className={`bg-white rounded-[32px] border-2 transition-all duration-500 p-8 shadow-sm group ${
              machine.status === 'Running' ? 'border-orange-500 shadow-orange-500/10' : 'border-gray-50 hover:border-black'
            }`}>
              <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-colors ${
                  machine.status === 'Running' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-400 group-hover:bg-black group-hover:text-white'
                }`}>
                  <i className={`fa-solid ${
                    machine.type === 'Offset' ? 'fa-print' : 
                    machine.type === 'Die-Cut' ? 'fa-scissors' : 
                    machine.type === 'Finishing' ? 'fa-box-open' : 'fa-ruler-combined'
                  }`}></i>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{machine.id}</p>
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                    machine.status === 'Running' ? 'bg-orange-100 text-orange-600 animate-pulse' : 'bg-gray-100 text-gray-500'
                  }`}>{machine.status}</span>
                </div>
              </div>

              <h4 className="text-lg font-black text-gray-900 uppercase italic tracking-tight mb-2">{machine.name}</h4>
              
              <div className="space-y-4 pt-4 border-t border-gray-50">
                <div>
                   <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">Assigned Operator</label>
                   {editingOperatorId === machine.id ? (
                     <div className="flex space-x-2">
                        <input 
                          autoFocus
                          type="text" 
                          value={tempOperatorName}
                          onChange={(e) => setTempOperatorName(e.target.value)}
                          className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-2 text-xs font-black uppercase outline-none"
                        />
                        <button onClick={() => handleUpdateOperator(machine.id)} className="bg-black text-white px-3 rounded-lg"><i className="fa-solid fa-check text-[10px]"></i></button>
                     </div>
                   ) : (
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-gray-900 uppercase">{machine.assignedOperator || <span className="text-gray-300 italic">Unassigned</span>}</span>
                        <button onClick={() => { setEditingOperatorId(machine.id); setTempOperatorName(machine.assignedOperator); }} className="text-gray-300 hover:text-orange-500"><i className="fa-solid fa-user-pen text-[10px]"></i></button>
                     </div>
                   )}
                </div>

                {machine.currentJobId ? (
                   <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                      <p className="text-[8px] font-black text-orange-500 uppercase mb-1">Live Execution</p>
                      <p className="text-xs font-black text-gray-900 truncate">Job: {machine.currentJobId}</p>
                      <button 
                        onClick={() => setActiveSheetMachineId(machine.id)}
                        className="w-full mt-3 bg-black text-white py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-orange-600 transition"
                      >
                         Open Production Card
                      </button>
                   </div>
                ) : (
                  <div className="pt-2">
                    {managerQueue.length > 0 ? (
                      <select 
                        onChange={(e) => e.target.value && handleAssignJobToMachine(e.target.value, machine.id)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-[10px] font-black uppercase tracking-widest text-center"
                      >
                         <option value="">Dispatch Job...</option>
                         {managerQueue.map(job => (
                           <option key={job.id} value={job.id}>{job.id} - {job.customerName}</option>
                         ))}
                      </select>
                    ) : (
                      <p className="text-[9px] text-gray-300 font-black uppercase text-center py-2 italic">Queue Empty</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Production Card Modal */}
      {activeSheetMachineId && activeSheet && activeMachine && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
             <div className="bg-orange-500 p-8 flex justify-between items-center shrink-0">
                <div className="text-white">
                   <h3 className="text-2xl font-black uppercase italic tracking-tighter leading-none">Job Handover & QC Sheet</h3>
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">
                     {isDieCut ? 'Cylinder Die Cut Console' : 
                      isFinishing ? 'Folding & Gluing Console' : 
                      isCutting ? 'Paper Cutting Console' :
                      'Heidelberg KORS Console'}
                   </p>
                </div>
                <button onClick={() => setActiveSheetMachineId(null)} className="text-white hover:rotate-90 transition duration-300">
                   <i className="fa-solid fa-xmark text-2xl"></i>
                </button>
             </div>

             <div className="p-10 overflow-y-auto space-y-10 custom-scrollbar">
                {/* Operator Identity Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-100 pb-10">
                   <div className="space-y-4">
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Operator's Name</label>
                         <input 
                            type="text" 
                            value={activeSheet.operatorName}
                            onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, operatorName: e.target.value}})}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm font-black uppercase focus:ring-2 focus:ring-orange-500 outline-none"
                         />
                      </div>
                   </div>
                   <div className="space-y-4">
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Date</label>
                         <input 
                            type="date" 
                            value={activeSheet.date}
                            onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, date: e.target.value}})}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm font-black focus:ring-2 focus:ring-orange-500 outline-none"
                         />
                      </div>
                   </div>
                </div>

                {/* Handover Section */}
                <section className="space-y-6">
                   <h4 className="text-[11px] font-black text-orange-600 uppercase tracking-widest flex items-center">
                      <span className="w-1.5 h-4 bg-orange-500 mr-3 rounded-full"></span>
                      Phase 1: Handover Confirmation to the {isDieCut ? 'Die-Cutting' : isFinishing ? 'Gluing' : isCutting ? 'Cutting' : 'Printing'} Team
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-6 bg-gray-50 rounded-[32px] border border-gray-100 flex items-center justify-between">
                         <span className="text-[10px] font-black uppercase text-gray-500">
                           {isDieCut ? 'Printed materials received?' : 
                            isFinishing ? 'Assembled products received?' : 
                            isCutting ? 'Printed materials received?' :
                            'Papers received?'}
                         </span>
                         <button 
                           onClick={() => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, papersReceived: !activeSheet.papersReceived}})}
                           className={`w-14 h-8 rounded-full relative transition-colors ${activeSheet.papersReceived ? 'bg-black' : 'bg-gray-200'}`}
                         >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${activeSheet.papersReceived ? 'left-7' : 'left-1 shadow-sm'}`}></div>
                         </button>
                      </div>
                      <div className="col-span-1">
                         <label className="text-[9px] font-black text-gray-400 uppercase mb-2 block">Submission / Starting Date</label>
                         <input type="text" value={activeSheet.startDate} readOnly className="w-full bg-white border border-gray-200 rounded-2xl p-4 text-xs font-black font-mono text-gray-400" />
                      </div>
                      <div className="col-span-1">
                         <label className="text-[9px] font-black text-gray-400 uppercase mb-2 block">Est. Handover Date</label>
                         <input 
                           type="date" 
                           value={activeSheet.estimatedHandover}
                           onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, estimatedHandover: e.target.value}})}
                           className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-xs font-black focus:ring-2 focus:ring-orange-500 outline-none" 
                         />
                      </div>
                   </div>
                </section>

                {/* Quality Check Section */}
                <section className="space-y-6">
                   <h4 className="text-[11px] font-black text-orange-600 uppercase tracking-widest flex items-center">
                      <span className="w-1.5 h-4 bg-orange-500 mr-3 rounded-full"></span>
                      Phase 2: Post-{isDieCut ? 'Die-cutting' : isFinishing ? 'Gluing' : isCutting ? 'Cutting' : 'Printing'} Quality Audit
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                            <span className="text-[10px] font-black uppercase text-gray-500">
                              {isDieCut ? 'Proper cutting alignment achieved?' : 
                               isFinishing ? 'Proper alignment of glued sections?' : 
                               isCutting ? 'Proper cutting alignment achieved?' :
                               'Alignment & Clarity OK?'}
                            </span>
                            <input 
                              type="checkbox" 
                              checked={activeSheet.alignmentAcceptable}
                              onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, alignmentAcceptable: e.target.checked}})}
                              className="w-6 h-6 accent-black" 
                            />
                         </div>
                         
                         {(isDieCut || isCutting) && (
                           <>
                             <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                                <span className="text-[10px] font-black uppercase text-gray-500">Clean edges (no tearing/fraying)?</span>
                                <input 
                                  type="checkbox" 
                                  checked={activeSheet.edgesClean}
                                  onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, edgesClean: e.target.checked}})}
                                  className="w-6 h-6 accent-black" 
                                />
                             </div>
                             <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                                <span className="text-[10px] font-black uppercase text-gray-500">Shapes meet specifications?</span>
                                <input 
                                  type="checkbox" 
                                  checked={activeSheet.meetsSpecs}
                                  onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, meetsSpecs: e.target.checked}})}
                                  className="w-6 h-6 accent-black" 
                                />
                             </div>
                           </>
                         )}

                         {isFinishing && (
                           <>
                             <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                                <span className="text-[10px] font-black uppercase text-gray-500">Strong adhesive bonds?</span>
                                <input 
                                  type="checkbox" 
                                  checked={activeSheet.strongBonds}
                                  onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, strongBonds: e.target.checked}})}
                                  className="w-6 h-6 accent-black" 
                                />
                             </div>
                             <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                                <span className="text-[10px] font-black uppercase text-gray-500">No excess glue residue?</span>
                                <input 
                                  type="checkbox" 
                                  checked={activeSheet.noResidue}
                                  onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, noResidue: e.target.checked}})}
                                  className="w-6 h-6 accent-black" 
                                />
                             </div>
                           </>
                         )}

                         {isOffset && (
                           <div className="p-6 border border-gray-100 rounded-[32px] bg-white shadow-sm space-y-4">
                              <div className="flex items-center justify-between">
                                 <span className="text-[10px] font-black uppercase text-gray-500">Color Consistency?</span>
                                 <input 
                                   type="checkbox" 
                                   checked={activeSheet.colorAccuracy}
                                   onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, colorAccuracy: e.target.checked}})}
                                   className="w-6 h-6 accent-black" 
                                 />
                              </div>
                              {!activeSheet.colorAccuracy && (
                                <input 
                                  placeholder="State Reason for Discrepancy..."
                                  value={activeSheet.colorReason}
                                  onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, colorReason: e.target.value}})}
                                  className="w-full border-b border-orange-200 p-2 text-[10px] font-bold uppercase focus:border-orange-500 outline-none" 
                                />
                              )}
                           </div>
                         )}

                         <div className="p-6 border border-gray-100 rounded-[32px] bg-white shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                               <span className="text-[10px] font-black uppercase text-gray-500">Any discrepancies / defects?</span>
                               <input 
                                 type="checkbox" 
                                 checked={activeSheet.hasDefects}
                                 onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, hasDefects: e.target.checked}})}
                                 className="w-6 h-6 accent-black" 
                               />
                            </div>
                            {activeSheet.hasDefects && (
                              <div className="flex items-center space-x-3">
                                 <span className="text-[9px] font-black text-gray-400 uppercase">Wastage Count:</span>
                                 <input 
                                   type="number"
                                   value={activeSheet.wastageCount}
                                   onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, wastageCount: parseInt(e.target.value) || 0}})}
                                   className="flex-1 bg-gray-50 rounded-lg p-2 text-xs font-black outline-none" 
                                 />
                              </div>
                            )}
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div className="bg-gray-900 p-6 rounded-[32px] text-white flex flex-col justify-center">
                            <label className="text-[8px] font-black text-gray-400 uppercase mb-2 block tracking-widest">
                               {isOffset ? 'Net Print Count' : 
                                isDieCut ? 'Net Die-Cut pieces count' : 
                                isCutting ? 'Net Cut pieces count' :
                                'Net glued pieces count'}
                            </label>
                            <input 
                               type="number" 
                               value={activeSheet.netCount}
                               onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, netCount: parseInt(e.target.value) || 0}})}
                               className="bg-transparent border-b border-orange-500 text-3xl font-black w-full outline-none py-2" 
                            />
                         </div>
                         <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 flex flex-col justify-center">
                            <label className="text-[8px] font-black text-gray-400 uppercase mb-2 block tracking-widest">Overtime Required?</label>
                            <div className="flex items-center space-x-4 mb-2">
                               <button 
                                 onClick={() => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, overtimeRequired: true}})}
                                 className={`flex-1 py-1 rounded text-[8px] font-black uppercase border ${activeSheet.overtimeRequired ? 'bg-black text-white' : 'bg-white text-gray-400'}`}
                               >Yes</button>
                               <button 
                                 onClick={() => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, overtimeRequired: false}})}
                                 className={`flex-1 py-1 rounded text-[8px] font-black uppercase border ${!activeSheet.overtimeRequired ? 'bg-black text-white' : 'bg-white text-gray-400'}`}
                               >No</button>
                            </div>
                            <input 
                               type="number" 
                               placeholder="Hours"
                               value={activeSheet.overtimeHours}
                               onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, overtimeHours: parseFloat(e.target.value) || 0})}
                               className="bg-transparent border-b border-gray-200 text-3xl font-black w-full outline-none py-1" 
                            />
                         </div>
                         <div className="col-span-2">
                            <button 
                              onClick={() => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, approvedForNextDept: !activeSheet.approvedForNextDept}})}
                              className={`w-full p-4 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all ${activeSheet.approvedForNextDept ? 'bg-black text-white border-black' : 'bg-white text-gray-400 border-gray-100 hover:border-black'}`}
                            >
                               {isOffset ? 'Approved for handover to die-cutting team' : 
                                isDieCut ? 'Approved for handover to finishing team' : 
                                (isCutting || isFinishing) ? 'Approved for handover to manual assembly team' :
                                'Approved for next phase'}
                            </button>
                         </div>
                      </div>
                   </div>
                </section>

                {/* Team Performance Section */}
                <section className="bg-gray-950 p-10 rounded-[48px] text-white relative overflow-hidden">
                   <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div>
                         <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em] mb-6">Performance Analytics</h4>
                         <div className="space-y-6">
                            <div>
                               <div className="flex justify-between text-[10px] font-black uppercase mb-3">
                                  <span>Efficiency Level</span>
                                  <span className="text-orange-500">{activeSheet.performanceScale}%</span>
                               </div>
                               <input 
                                  type="range" 
                                  min="0" max="100" 
                                  value={activeSheet.performanceScale}
                                  onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, performanceScale: parseInt(e.target.value)}})}
                                  className="w-full h-1 bg-gray-800 rounded-full appearance-none accent-orange-500" 
                               />
                            </div>
                            <div className="flex items-center space-x-6">
                               <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center">
                                  <i className="fa-solid fa-clock text-orange-500 text-xl"></i>
                               </div>
                               <div>
                                  <p className="text-[8px] font-black text-gray-500 uppercase">Current Session Time</p>
                                  <p className="text-xl font-black">4h 22m</p>
                               </div>
                            </div>
                         </div>
                      </div>
                      <div>
                         <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-3 text-right">Task Comments</h4>
                         <textarea 
                            value={activeSheet.comments}
                            onChange={(e) => setSheetData({...sheetData, [activeSheetMachineId]: {...activeSheet, comments: e.target.value}})}
                            placeholder="Shift logs, machine feedback, or floor notes..."
                            className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-sm outline-none focus:ring-1 focus:ring-orange-500 min-h-[120px] resize-none"
                         ></textarea>
                      </div>
                   </div>
                   <i className="fa-solid fa-gauge-high absolute right-[-20px] bottom-[-20px] text-9xl text-white/5 rotate-12"></i>
                </section>
             </div>

             <div className="p-8 border-t border-gray-100 flex justify-end shrink-0 bg-white">
                <button 
                  onClick={() => handleCompleteMachineJob(activeSheetMachineId)}
                  className="bg-black text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition shadow-2xl"
                >
                   Finalize Production & Exit
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Dispatch Queue */}
      <section>
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-2xl font-black text-gray-900 flex items-center italic uppercase">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center mr-4 shadow-lg">
              <i className="fa-solid fa-layer-group text-orange-500"></i>
            </div>
            Job Dispatch Queue
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {managerQueue.length === 0 ? (
            <div className="col-span-full py-16 text-center border-2 border-dashed border-gray-100 rounded-[32px] bg-white">
               <p className="text-xs font-black text-gray-300 uppercase tracking-widest">Floor Dispatch Synchronized</p>
            </div>
          ) : (
            managerQueue.map(job => (
              <div key={job.id} className="bg-white border border-gray-100 rounded-[32px] shadow-sm p-6 hover:shadow-xl transition-all duration-500">
                 <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] font-black text-orange-500 font-mono"># {job.id}</span>
                    <span className="bg-green-50 text-green-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Ready</span>
                 </div>
                 <h3 className="font-black text-gray-900 leading-tight mb-2 uppercase text-sm truncate">{job.customerName}</h3>
                 <p className="text-[10px] text-gray-400 font-bold mb-4 uppercase">{job.productType}</p>
                 <div className="flex items-center space-x-2 text-[9px] font-black text-gray-500 uppercase">
                    <i className="fa-solid fa-box-open"></i>
                    <span>{job.quantity.toLocaleString()} Units</span>
                 </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Floor Ledger */}
      <section>
        <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center italic uppercase px-2">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center mr-4 shadow-lg">
            <i className="fa-solid fa-list-check text-white"></i>
          </div>
          Active Production Ledger
        </h2>
        <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">
              <tr>
                <th className="px-8 py-6">ID</th>
                <th className="px-8 py-6">Client</th>
                <th className="px-8 py-6">Payload</th>
                <th className="px-8 py-6">Status</th>
                <th className="px-8 py-6 text-right">Floor Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-xs font-bold text-gray-600">
              {activeJobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50/50 transition duration-300">
                  <td className="px-8 py-6 text-orange-600 font-mono font-black">{job.id}</td>
                  <td className="px-8 py-6">
                    <p className="text-black font-black uppercase">{job.customerName}</p>
                    <p className="text-[9px] text-gray-400 uppercase tracking-tight mt-1">{job.productType}</p>
                  </td>
                  <td className="px-8 py-6 uppercase">{job.quantity.toLocaleString()} Units</td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                      job.status === JobStatus.IN_PRODUCTION ? 'bg-orange-50 text-orange-600 border border-orange-100 animate-pulse' : 'bg-gray-50 text-gray-400 border border-gray-100'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    {job.status === JobStatus.SCHEDULED ? (
                      <button 
                        onClick={() => onUpdateStatus(job.id, { status: JobStatus.IN_PRODUCTION })}
                        className="bg-black text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-orange-600 transition shadow-lg"
                      >
                        Start Batch
                      </button>
                    ) : (
                      <button 
                        onClick={() => onUpdateStatus(job.id, { status: JobStatus.PRODUCTION_COMPLETE })}
                        className="bg-orange-500 text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-600 transition shadow-lg"
                      >
                        Complete Batch
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ProductionPortal;
