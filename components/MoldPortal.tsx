
import React from 'react';
import { MOCK_DIES } from '../constants';

const MoldPortal: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Mold & Die Portal</h2>
          <p className="text-sm text-gray-500">Digital twin library of physical cutting dies.</p>
        </div>
        <button className="px-4 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition shadow-sm">
          <i className="fa-solid fa-plus mr-2"></i> Add New Die
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_DIES.map(die => (
          <div key={die.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
            <div className="h-32 bg-gray-50 flex items-center justify-center relative border-b overflow-hidden">
               <i className="fa-solid fa-shapes text-gray-200 text-6xl group-hover:scale-110 transition duration-500"></i>
               {die.customerOwned && (
                 <span className="absolute top-3 left-3 bg-blue-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter">Customer Owned</span>
               )}
               <span className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                 die.status === 'Warning' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
               }`}>
                 {die.status}
               </span>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-lg mb-1">{die.name}</h3>
              <p className="text-xs font-mono text-gray-400 mb-4">{die.id}</p>
              
              <div className="space-y-3 mb-6">
                <div>
                  <div className="flex justify-between text-xs mb-1 font-bold">
                    <span className="text-gray-400 uppercase tracking-tighter">Lifespan Usage</span>
                    <span>{(die.totalHits / 10000).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full">
                    <div 
                      className={`h-2 rounded-full ${die.status === 'Warning' ? 'bg-orange-500' : 'bg-green-500'}`} 
                      style={{ width: `${(die.totalHits / 10000)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Total Hits:</span>
                  <span className="font-bold">{die.totalHits.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Last Used:</span>
                  <span className="font-bold">{die.lastUsed}</span>
                </div>
              </div>

              <div className="flex space-x-2">
                <button className="flex-1 bg-gray-900 text-white py-2 rounded text-xs font-bold hover:bg-black transition">
                  Usage Log
                </button>
                <button className="flex-1 bg-white border border-gray-200 text-gray-600 py-2 rounded text-xs font-bold hover:bg-gray-50 transition">
                  Maintenance
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoldPortal;
