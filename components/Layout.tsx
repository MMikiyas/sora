
import React from 'react';
import { UserRole } from '../types';
import Logo from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: UserRole;
  onUserSwitch: (role: UserRole) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  stats: { activeJobsCount: number; pendingFinanceCount: number };
}

const Layout: React.FC<LayoutProps> = ({ children, currentUser, onUserSwitch, activeTab, onTabChange, stats }) => {
  const tabs = [
    { name: 'CEO Dashboard', icon: 'fa-crown', role: UserRole.CEO },
    { name: 'Sales Intake', icon: 'fa-file-invoice-dollar', role: UserRole.SALES_REP },
    { name: 'Finance Gate', icon: 'fa-vault', role: UserRole.FINANCE, badge: stats.pendingFinanceCount },
    { name: 'Graphic Design', icon: 'fa-pen-nib', role: UserRole.GRAPHIC_DESIGNER },
    { name: 'Plate & Die Tech', icon: 'fa-layer-group', role: UserRole.PLATE_DIE_TECH },
    { name: 'Production Mgmt', icon: 'fa-calendar-check', role: UserRole.PRODUCTION_MANAGER },
    { name: 'Quality Control', icon: 'fa-clipboard-check', role: UserRole.QUALITY_CONTROL },
    { name: 'Logistics & Packing', icon: 'fa-box-open', role: UserRole.QUALITY_CONTROL }, 
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-black text-white flex flex-col hidden md:flex shrink-0">
        <div className="p-6 flex items-center space-x-3 border-b border-gray-800">
          <Logo className="w-10 h-10 shadow-lg" />
          <div>
            <h1 className="font-black text-sm tracking-tighter leading-none">WEPACK</h1>
            <p className="text-[7px] text-orange-500 font-black tracking-widest uppercase">Printing & Packaging</p>
          </div>
        </div>

        <nav className="flex-1 mt-4 overflow-y-auto px-4 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.name}
              onClick={() => onTabChange(tab.name)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.name 
                  ? 'bg-orange-500 text-white shadow-lg' 
                  : 'hover:bg-gray-900 text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center">
                <i className={`fa-solid ${tab.icon} w-5 text-sm`}></i>
                <span className="ml-3 font-bold text-xs uppercase tracking-tight">{tab.name}</span>
              </div>
              {tab.badge ? (
                <span className="bg-white text-black text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="p-4 bg-gray-950 border-t border-gray-900">
          <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Impersonate Role</label>
          <select
            value={currentUser}
            onChange={(e) => onUserSwitch(e.target.value as UserRole)}
            className="w-full bg-gray-900 border border-gray-800 text-[10px] text-gray-300 rounded-lg p-2 focus:ring-1 focus:ring-orange-500 outline-none"
          >
            {Object.values(UserRole).map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center space-x-2">
             <span className="text-gray-400 font-black text-[10px] uppercase tracking-widest">Pipeline</span>
             <i className="fa-solid fa-chevron-right text-[8px] text-gray-300"></i>
             <span className="font-black text-black text-xs uppercase">{activeTab}</span>
          </div>
          <div className="flex items-center space-x-4">
             <div className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-[9px] font-black uppercase border border-orange-100">
               Live: {stats.activeJobsCount} Active Jobs
             </div>
             <div className="w-8 h-8 rounded-full bg-gray-100 border flex items-center justify-center">
               <i className="fa-solid fa-user text-gray-400 text-xs"></i>
             </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
