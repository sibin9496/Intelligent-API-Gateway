import React from 'react';

const SecurityPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-900">Security Guides</h1>
          <p className="text-slate-500 mt-2">Learn how to secure your API connections.</p>
        </div>
        
        <div className="grid gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h2 className="text-xl font-bold text-slate-800">Authentication</h2>
            <p className="text-slate-600 mt-2">Always implement bearer token validation on your edge routers to prevent unauthorized invocations.</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h2 className="text-xl font-bold text-slate-800">Rate Limiting</h2>
            <p className="text-slate-600 mt-2">Ensure your distributed points have global rate limiters active to restrict DDoS vectors.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityPage;
