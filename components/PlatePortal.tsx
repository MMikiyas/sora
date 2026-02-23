
import React from 'react';
import { Job, JobStatus } from '../types';

interface PlatePortalProps {
  jobs: Job[];
  onUpdateStatus: (id: string, updates: Partial<Job>) => void;
}

const PlatePortal: React.FC<PlatePortalProps> = ({ jobs, onUpdateStatus }) => {
  const awaitingPlates = jobs.filter(j => j.status === JobStatus.ARTWORK_APPROVED);

  return (
    <div className="space-y-6">
      <div className="bg-black text-white p-8 rounded-2xl shadow-xl border-b-4 border-orange-500 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter">Plate & Die Preparation</h2>
          <p className="text-gray-400 text-xs mt-1 font-bold uppercase tracking-widest">Step 4: Physical Asset Readiness</p>
        </div>
        <div className="text-right">
          <span className="text-4xl font-black text-orange-500">{awaitingPlates.length}</span>
          <p className="text-[10px] text-gray-500 font-black uppercase">Jobs Awaiting Setup</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {awaitingPlates.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border-2 border-dashed">
            <i className="fa-solid fa-layer-group text-gray-200 text-6xl mb-4"></i>
            <p className="text-gray-400 font-black uppercase tracking-widest">Plate queue is currently clear</p>
          </div>
        ) : (
          awaitingPlates.map(job => (
            <div key={job.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:border-orange-200 transition">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-orange-600 font-mono font-black text-xs">{job.id}</span>
                  <h3 className="text-lg font-black text-gray-900 leading-tight">{job.customerName}</h3>
                </div>
                <button className="text-[10px] font-black bg-gray-100 text-gray-600 px-2 py-1 rounded uppercase tracking-widest hover:bg-black hover:text-white transition">
                  <i className="fa-solid fa-eye mr-1"></i> Specifications
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Stock</p>
                  <p className="text-xs font-bold text-gray-800">{job.specifications.paperStock}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Molds</p>
                  <p className="text-xs font-bold text-gray-800">Die #{job.specifications.cuttingDieId || 'NEW'}</p>
                </div>
              </div>

              <div className="space-y-2">
                <button 
                  onClick={() => onUpdateStatus(job.id, { status: JobStatus.PLATES_MOLDS_READY })}
                  className="w-full bg-black text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition shadow-lg flex items-center justify-center"
                >
                  <i className="fa-solid fa-check-double mr-2"></i> Confirm Plates & Dies Ready
                </button>
                <button className="w-full bg-white border border-gray-200 text-red-500 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 transition">
                  Report Asset Defect
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlatePortal;
