import React from 'react';

const CommunityPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-900">Community Forum</h1>
          <p className="text-slate-500 mt-2">Join the discussion with other developers.</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center">
          <span className="text-6xl mb-4 block">💬</span>
          <h2 className="text-xl font-bold text-slate-800 mb-4">Forums are currently read-only.</h2>
          <p className="text-slate-600 mb-6">We are migrating our community platform to a new system. Please check back next week.</p>
          <button className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl" disabled>
            Join Discord (Coming Soon)
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommunityPage;
