
import React, { useState, useEffect } from 'react';
import { Job, JobStatus, DesignStatus } from '../types';

interface DesignPortalProps {
  jobs: Job[];
  onUpdateStatus: (id: string, updates: Partial<Job>) => void;
}

const DESIGN_STEPS = [
  { status: DesignStatus.BRIEFING, icon: 'fa-file-lines' },
  { status: DesignStatus.DIELINE, icon: 'fa-vector-square' },
  { status: DesignStatus.LAYOUT, icon: 'fa-object-group' },
  { status: DesignStatus.PREFLIGHT, icon: 'fa-microscope' },
  { status: DesignStatus.PROOFING, icon: 'fa-paper-plane' },
  { status: DesignStatus.LOCKED, icon: 'fa-lock' },
];

const DesignPortal: React.FC<DesignPortalProps> = ({ jobs, onUpdateStatus }) => {
  const [timers, setTimers] = useState<Record<string, number>>({});

  // Design studio handles jobs where deposit is cleared or in design progress
  const designJobs = jobs.filter(j => 
    j.status === JobStatus.DEPOSIT_CLEARED || 
    j.status === JobStatus.ARTWORK_IN_PROGRESS
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => {
        const newTimers = { ...prev };
        designJobs.forEach(job => {
          if (!newTimers[job.id]) newTimers[job.id] = 0;
          newTimers[job.id] += 1;
        });
        return newTimers;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [designJobs]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;
  };

  const handleNextStep = (job: Job) => {
    const currentIndex = DESIGN_STEPS.findIndex(s => s.status === (job.designStatus || DesignStatus.BRIEFING));
    if (currentIndex < DESIGN_STEPS.length - 1) {
      const nextStep = DESIGN_STEPS[currentIndex + 1].status;
      const updates: Partial<Job> = { 
        designStatus: nextStep,
        status: JobStatus.ARTWORK_IN_PROGRESS 
      };
      
      if (nextStep === DesignStatus.LOCKED) {
        updates.status = JobStatus.ARTWORK_APPROVED;
      }
      
      onUpdateStatus(job.id, updates);
    }
  };

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-black text-white p-10 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center justify-between border-b-8 border-orange-500">
        <div>
          <div className="flex items-center space-x-3 mb-2">
             <span className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></span>
             <h2 className="text-3xl font-black uppercase italic tracking-tighter">Design Studio Floor</h2>
          </div>
          <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Pre-press & Artwork Engineering Unit</p>
        </div>
        <div className="mt-6 md:mt-0 flex space-x-4">
           <div className="text-center px-6 border-r border-gray-800">
              <p className="text-2xl font-black text-orange-500">{designJobs.length}</p>
              <p className="text-[9px] text-gray-500 uppercase font-black">Active Boards</p>
           </div>
           <div className="text-center px-6">
              <p className="text-2xl font-black text-white">4.2h</p>
              <p className="text-[9px] text-gray-500 uppercase font-black">Avg Cycle Time</p>
           </div>
        </div>
      </div>

      {/* Main Workflow Board */}
      <div className="grid grid-cols-1 gap-8">
        {designJobs.length === 0 ? (
          <div className="py-32 text-center bg-white rounded-3xl border-4 border-dashed border-gray-100">
            <i className="fa-solid fa-wand-magic-sparkles text-gray-100 text-8xl mb-6"></i>
            <p className="text-gray-400 font-black uppercase tracking-widest text-sm">Design pipeline is fully synchronized</p>
          </div>
        ) : (
          designJobs.map(job => {
            const currentStatus = job.designStatus || DesignStatus.BRIEFING;
            const stepIndex = DESIGN_STEPS.findIndex(s => s.status === currentStatus);
            const progress = ((stepIndex + 1) / DESIGN_STEPS.length) * 100;

            return (
              <div key={job.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col lg:flex-row">
                {/* Visual Status Sidebar */}
                <div className="lg:w-72 bg-gray-50 p-8 border-r border-gray-100 flex flex-col justify-between">
                   <div>
                      <span className="text-[10px] font-black text-orange-600 bg-orange-100 px-2 py-1 rounded uppercase tracking-widest">{job.id}</span>
                      <h3 className="text-xl font-black text-gray-900 mt-3 leading-tight uppercase">{job.customerName}</h3>
                      <p className="text-xs font-bold text-gray-400 mt-1 uppercase">{job.productType}</p>
                   </div>
                   
                   <div className="mt-8 space-y-4">
                      <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
                         <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Time in Studio</p>
                         <p className="text-lg font-mono font-black text-black">{formatTime(timers[job.id] || 0)}</p>
                      </div>
                      <div className="flex items-center space-x-2 text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">
                         <i className="fa-solid fa-clock-rotate-left"></i>
                         <span>SLA: 24h Remaining</span>
                      </div>
                   </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 p-8 flex flex-col">
                   {/* Progress Stepper */}
                   <div className="mb-10">
                      <div className="flex justify-between items-end mb-4 px-2">
                         <span className="text-[10px] font-black text-black uppercase tracking-widest">Workflow Progress</span>
                         <span className="text-xs font-black text-orange-500">{Math.round(progress)}%</span>
                      </div>
                      <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                         <div 
                          className="absolute h-full bg-black transition-all duration-700 ease-out" 
                          style={{ width: `${progress}%` }}
                         ></div>
                      </div>
                      <div className="mt-6 grid grid-cols-6 gap-2">
                         {DESIGN_STEPS.map((step, idx) => (
                           <div key={step.status} className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-colors ${
                                idx <= stepIndex ? 'bg-orange-500 text-white shadow-lg' : 'bg-gray-100 text-gray-300'
                              }`}>
                                 <i className={`fa-solid ${step.icon}`}></i>
                              </div>
                              <p className={`hidden sm:block text-[8px] mt-2 font-black uppercase text-center tracking-tighter ${
                                idx === stepIndex ? 'text-black' : 'text-gray-300'
                              }`}>
                                {step.status.split(' ')[0]}
                              </p>
                           </div>
                         ))}
                      </div>
                   </div>

                   {/* Step Details & Actions */}
                   <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="p-6 bg-gray-900 rounded-2xl text-white">
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-4">Node Directive</h4>
                         <div className="space-y-3">
                            {currentStatus === DesignStatus.BRIEFING && (
                              <p className="text-sm font-medium text-gray-300">Review sales ticket for specific Pantone colors and substrate thickness requirements.</p>
                            )}
                            {currentStatus === DesignStatus.DIELINE && (
                              <p className="text-sm font-medium text-gray-300">Generate technical CAD dieline based on {job.specifications.dimensions?.length}x{job.specifications.dimensions?.width}x{job.specifications.dimensions?.height} specifications.</p>
                            )}
                            {currentStatus === DesignStatus.PREFLIGHT && (
                              <div className="space-y-2">
                                 {['Resolution Check', 'Spot Color Map', 'Overprint Preview', 'Die-line Lock'].map(check => (
                                   <label key={check} className="flex items-center space-x-3 cursor-pointer hover:bg-white/5 p-1 rounded">
                                      <input type="checkbox" className="accent-orange-500" />
                                      <span className="text-[10px] font-bold uppercase">{check}</span>
                                   </label>
                                 ))}
                              </div>
                            )}
                            {currentStatus === DesignStatus.PROOFING && (
                              <p className="text-sm font-medium text-gray-300">Awaiting digital sign-off from Client Relations manager.</p>
                            )}
                         </div>
                      </div>

                      <div className="flex flex-col justify-end space-y-3">
                         <button 
                          onClick={() => handleNextStep(job)}
                          className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition shadow-xl shadow-orange-500/20 flex items-center justify-center"
                         >
                            <span>
                              {stepIndex === DESIGN_STEPS.length - 2 ? 'Final Artwork Lock' : `Proceed to ${DESIGN_STEPS[stepIndex+1].status}`}
                            </span>
                            <i className="fa-solid fa-arrow-right ml-3"></i>
                         </button>
                         <div className="grid grid-cols-2 gap-3">
                            <button className="bg-gray-100 text-gray-900 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-gray-200 transition">
                               Upload Assets
                            </button>
                            <button className="bg-gray-100 text-gray-900 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-gray-200 transition text-red-600">
                               Flag Issue
                            </button>
                         </div>
                      </div>
                   </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DesignPortal;
