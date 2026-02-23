
import React, { useState } from 'react';
import { UserRole, Job, JobStatus } from './types';
import { MOCK_JOBS } from './constants';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import OrderIntake from './components/OrderIntake';
import FinancePortal from './components/FinancePortal';
import ProductionPortal from './components/ProductionPortal';
import DesignPortal from './components/DesignPortal';
import PlatePortal from './components/PlatePortal';
import QualityControlPortal from './components/QualityControlPortal';
import LogisticsPortal from './components/LogisticsPortal';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserRole>(UserRole.CEO);
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS as unknown as Job[]);
  const [activeTab, setActiveTab] = useState('CEO Dashboard');

  const handleCreateJob = (newJob: Job) => {
    setJobs([...jobs, newJob]);
  };

  const updateJobStatus = (id: string, updates: Partial<Job>) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, ...updates } : j));
  };

  const activeJobsCount = jobs.filter(j => j.status !== JobStatus.SHIPPED).length;
  const pendingFinanceCount = jobs.filter(j => j.status === JobStatus.PENDING_DEPOSIT || j.status === JobStatus.FINAL_PAYMENT_PENDING).length;

  const renderContent = () => {
    switch (activeTab) {
      case 'CEO Dashboard':
        return <Dashboard jobs={jobs} user={currentUser} />;
      case 'Sales Intake':
        return <OrderIntake onCreateJob={handleCreateJob} onUpdateJobStatus={updateJobStatus} jobs={jobs} />;
      case 'Finance Gate':
        return <FinancePortal jobs={jobs} onUpdateStatus={updateJobStatus} />;
      case 'Graphic Design':
        return <DesignPortal jobs={jobs} onUpdateStatus={updateJobStatus} />;
      case 'Plate & Die Tech':
        return <PlatePortal jobs={jobs} onUpdateStatus={updateJobStatus} />;
      case 'Production Mgmt':
        return <ProductionPortal jobs={jobs} onUpdateStatus={updateJobStatus} />;
      case 'Quality Control':
        return <QualityControlPortal jobs={jobs} onUpdateStatus={updateJobStatus} />;
      case 'Logistics & Packing':
        return <LogisticsPortal jobs={jobs} onUpdateStatus={updateJobStatus} />;
      default:
        return <Dashboard jobs={jobs} user={currentUser} />;
    }
  };

  return (
    <Layout
      currentUser={currentUser}
      onUserSwitch={(role) => setCurrentUser(role)}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      stats={{ activeJobsCount, pendingFinanceCount }}
    >
      <div className="max-w-7xl mx-auto">
        {renderContent()}
      </div>
    </Layout>
  );
};

export default App;
