
import React, { useState, useEffect } from 'react';
import { Job, UserRole, JobStatus } from '../types';
import { getProductionInsights } from '../services/geminiService';
import Logo from './Logo';

interface DashboardProps {
  jobs: Job[];
  user: UserRole;
}

interface StructuredInsights {
  flowScore: number;
  financialHealth: number;
  operationalFlow: { title: string; value: string; status: 'positive' | 'neutral' | 'negative' }[];
  financialMetrics: { label: string; amount: string; trend: string }[];
  recommendations: { category: string; action: string; priority: 'High' | 'Medium' | 'Low' }[];
  summaryText: string;
}

const Dashboard: React.FC<DashboardProps> = ({ jobs, user }) => {
  const [activeTimeframe, setActiveTimeframe] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [insights, setInsights] = useState<StructuredInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReportJob, setSelectedReportJob] = useState<Job | null>(null);

  useEffect(() => {
    async function loadInsights() {
      setLoading(true);
      const data = await getProductionInsights(jobs, activeTimeframe);
      setInsights(data);
      setLoading(false);
    }
    loadInsights();
  }, [jobs, activeTimeframe]);

  const stats = [
    { label: 'Active Pipeline', value: jobs.filter(j => j.status !== JobStatus.SHIPPED).length, icon: 'fa-microchip', color: 'orange' },
    { label: 'Financial Health', value: `${insights?.financialHealth || 0}%`, icon: 'fa-vault', color: 'green' },
    { label: 'Logistics Ready', value: jobs.filter(j => j.status === JobStatus.READY_FOR_SHIPPING).length, icon: 'fa-box-open', color: 'blue' },
    { label: 'Total Value', value: `ETB ${(jobs.reduce((acc, curr) => acc + curr.price, 0) / 1000).toFixed(1)}K`, icon: 'fa-chart-line', color: 'purple' },
  ];

  const certifiedJobs = jobs.filter(j => j.status === JobStatus.QC_PASSED || j.status === JobStatus.SHIPPED);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-12">
      {/* CEO Strategic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <div className="flex items-center space-x-4">
          <Logo className="w-16 h-16 shadow-2xl" />
          <div>
            <div className="flex items-center space-x-3 mb-1">
               <i className="fa-solid fa-shield-halved text-orange-500 text-xl"></i>
               <h2 className="text-3xl font-black text-black uppercase italic tracking-tighter">WEPACK INSIGHT ENGINE</h2>
            </div>
            <p className="text-xs text-gray-400 font-black uppercase tracking-[0.2em]">Strategic Factory Oversight • {user} Mode</p>
          </div>
        </div>
        <div className="flex space-x-3">
           <button onClick={handlePrint} className="px-6 py-3 bg-gray-50 text-gray-900 border border-gray-100 rounded-2xl text-[10px] font-black hover:bg-black hover:text-white transition shadow-sm uppercase tracking-widest flex items-center">
             <i className="fa-solid fa-file-pdf mr-2 text-orange-500"></i> Export Audit
           </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/5 transition duration-500 group relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{stat.label}</p>
              <p className="text-4xl font-black text-gray-900 tracking-tighter">{stat.value}</p>
            </div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gray-50 text-gray-400 group-hover:bg-black group-hover:text-orange-500 transition duration-500 relative z-10`}>
              <i className={`fa-solid ${stat.icon} text-xl`}></i>
            </div>
          </div>
        ))}
      </div>

      {/* AI INSIGHT ENGINE - INFOGRAPHIC DRIVEN */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 bg-white rounded-[40px] shadow-2xl border border-gray-100 overflow-hidden flex flex-col">
          {/* Engine Header & Sub-Nav */}
          <div className="bg-black p-10 flex flex-col md:flex-row items-center justify-between gap-8 border-b border-orange-500/30">
            <div className="flex items-center space-x-6">
               <div className="w-16 h-16 bg-gradient-to-tr from-orange-600 to-orange-400 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/20 relative">
                  <i className="fa-solid fa-brain text-white text-3xl animate-pulse"></i>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-black"></div>
               </div>
               <div>
                  <h3 className="text-white font-black text-2xl uppercase italic tracking-tighter">Neural Insights</h3>
                  <p className="text-orange-500/60 text-[10px] font-black uppercase tracking-[0.3em]">Structured Intelligence Hub v5.0</p>
               </div>
            </div>
            
            <div className="flex bg-gray-900 p-1.5 rounded-2xl border border-gray-800">
               {['Daily', 'Weekly', 'Monthly'].map((t) => (
                 <button 
                  key={t}
                  onClick={() => setActiveTimeframe(t as any)}
                  className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTimeframe === t 
                      ? 'bg-orange-500 text-white shadow-lg' 
                      : 'text-gray-500 hover:text-white'
                  }`}
                 >
                   {t}
                 </button>
               ))}
            </div>
          </div>

          <div className="p-10 relative">
            {loading && (
               <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-orange-600">Processing Industrial Telemetry...</p>
               </div>
            )}

            {!insights && !loading ? (
              <div className="py-20 text-center opacity-30">
                 <i className="fa-solid fa-triangle-exclamation text-6xl mb-4"></i>
                 <p className="font-black uppercase tracking-widest text-xs">Insight generation offline</p>
              </div>
            ) : insights ? (
              <div className="space-y-12">
                {/* Executive Summary Card */}
                <div className="bg-orange-50 p-8 rounded-3xl border-l-8 border-orange-500 shadow-inner">
                   <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-3 flex items-center">
                     <i className="fa-solid fa-info-circle mr-2"></i> Industrial Summary
                   </h4>
                   <p className="text-xl font-black text-gray-900 italic tracking-tight leading-relaxed">
                     {insights.summaryText}
                   </p>
                </div>

                {/* Infographic Dashboard */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {/* Flow Infographic */}
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 w-full text-center">Production Flow Velocity</h4>
                    <div className="relative w-40 h-40 flex items-center justify-center mb-6">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="80" cy="80" r="70" fill="transparent" stroke="#F3F4F6" strokeWidth="12" />
                        <circle 
                          cx="80" cy="80" r="70" 
                          fill="transparent" 
                          stroke="#000" 
                          strokeWidth="12" 
                          strokeDasharray="439.8" 
                          strokeDashoffset={439.8 - (439.8 * insights.flowScore) / 100}
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-3xl font-black">{insights.flowScore}%</p>
                        <p className="text-[8px] font-black text-gray-400 uppercase">Throughput</p>
                      </div>
                    </div>
                    <div className="w-full space-y-3">
                      {insights.operationalFlow.map((flow, i) => (
                        <div key={i} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <span className="text-[9px] font-black text-gray-500 uppercase">{flow.title}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            flow.status === 'positive' ? 'text-green-600 bg-green-50' : 
                            flow.status === 'negative' ? 'text-red-600 bg-red-50' : 'text-orange-600 bg-orange-50'
                          }`}>{flow.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Infographic */}
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 text-center">Financial Health Pulse</h4>
                    <div className="space-y-6">
                      {insights.financialMetrics.map((metric, i) => (
                        <div key={i} className="relative p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <p className="text-[9px] font-black text-gray-400 uppercase mb-1">{metric.label}</p>
                          <div className="flex justify-between items-end">
                             <p className="text-lg font-black text-gray-900">{metric.amount}</p>
                             <span className={`text-[10px] font-black italic ${
                               metric.trend.includes('+') || metric.trend.toLowerCase().includes('up') ? 'text-green-500' : 'text-red-500'
                             }`}>
                               {metric.trend}
                             </span>
                          </div>
                          <div className="h-1 bg-gray-200 mt-2 rounded-full overflow-hidden">
                             <div className={`h-full ${i === 0 ? 'bg-orange-500' : i === 1 ? 'bg-green-500' : 'bg-black'} rounded-full`} style={{ width: '80%' }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Strategic Priority Column */}
                  <div className="bg-gray-950 p-6 rounded-3xl text-white">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6 flex items-center">
                       <i className="fa-solid fa-list-check mr-2 text-orange-500"></i> AI Priorities
                    </h4>
                    <div className="space-y-4">
                      {insights.recommendations.map((rec, i) => (
                        <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-orange-500/50 transition duration-300">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest">{rec.category}</span>
                            <span className={`text-[7px] font-black px-1.5 py-0.5 rounded uppercase ${
                              rec.priority === 'High' ? 'bg-red-500 text-white' : 'bg-gray-700 text-gray-300'
                            }`}>{rec.priority}</span>
                          </div>
                          <p className="text-[11px] font-bold text-gray-200 leading-snug italic">"{rec.action}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Dispatch & Archive Sidebar */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 flex flex-col overflow-hidden h-full">
              <div className="p-8 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest">Audit Archive</h3>
                <i className="fa-solid fa-folder-tree text-orange-500"></i>
              </div>
              <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[600px]">
                {certifiedJobs.length === 0 ? (
                   <div className="text-center py-20 opacity-30">
                      <p className="text-[10px] font-black uppercase tracking-widest">Archive Empty</p>
                   </div>
                ) : (
                  certifiedJobs.map(job => (
                    <div key={job.id} className="p-5 bg-white rounded-3xl border border-gray-50 shadow-sm hover:border-orange-500 transition-all duration-300 group">
                       <div className="flex justify-between items-start mb-1">
                          <div>
                            <p className="text-[8px] font-black text-orange-500 uppercase tracking-widest">{job.id}</p>
                            <p className="text-xs font-black text-gray-900 uppercase truncate max-w-[140px]">{job.customerName}</p>
                          </div>
                          <i className="fa-solid fa-circle-check text-green-500 text-xs"></i>
                       </div>
                       <p className="text-[9px] text-gray-400 font-bold uppercase">{job.status}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="p-8 bg-black text-white text-center">
                 <button className="text-[10px] font-black uppercase tracking-[0.3em] hover:text-orange-500 transition">View Full Vault</button>
              </div>
           </div>
        </div>
      </div>

      {/* Factory Balance Sheet */}
      <div className="bg-white rounded-[48px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-10 py-10 border-b flex items-center justify-between">
          <div>
            <h3 className="font-black text-gray-900 text-xl uppercase italic tracking-tighter">Production Ledger</h3>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Industrial Asset Distribution</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[10px] uppercase tracking-[0.3em] text-gray-400 font-black">
              <tr>
                <th className="px-10 py-6">Job ID</th>
                <th className="px-10 py-6">Consignee</th>
                <th className="px-10 py-6">Stage</th>
                <th className="px-10 py-6">A/R Balance</th>
                <th className="px-10 py-6 text-center">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y text-xs font-bold text-gray-600">
              {jobs.map(job => (
                <tr key={job.id} className="hover:bg-orange-50/30 transition-all duration-300">
                  <td className="px-10 py-6 font-mono font-black text-orange-600">#{job.id}</td>
                  <td className="px-10 py-6 font-black text-gray-900 uppercase">{job.customerName}</td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                      job.status === JobStatus.IN_PRODUCTION ? 'bg-orange-50 text-orange-700 border-orange-100' :
                      job.status === JobStatus.SHIPPED ? 'bg-black text-white' :
                      'bg-gray-50 text-gray-500'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-10 py-6 font-mono font-black">
                     ETB {(job.price - (job.depositPaid + job.finalPaid)).toLocaleString()}
                  </td>
                  <td className="px-10 py-6 text-center">
                    <div className={`w-3 h-3 rounded-full mx-auto ${job.status === JobStatus.SHIPPED ? 'bg-green-500' : 'bg-orange-500 animate-pulse'}`}></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
