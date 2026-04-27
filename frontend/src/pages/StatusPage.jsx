import React from 'react';

const StatusPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-900">System Status</h1>
          <p className="text-slate-500 mt-2">All services are operating normally.</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-4 h-4 bg-emerald-500 rounded-full animate-pulse"></div>
            <h2 className="text-2xl font-bold text-slate-800">Operational</h2>
          </div>
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <div className="flex justify-between items-center py-2">
              <span className="font-semibold text-slate-700">API Gateway Edge</span>
              <span className="text-emerald-500 font-bold">100% Uptime</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="font-semibold text-slate-700">Database Cluster</span>
              <span className="text-emerald-500 font-bold">100% Uptime</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="font-semibold text-slate-700">Authentication Services</span>
              <span className="text-emerald-500 font-bold">100% Uptime</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusPage;
