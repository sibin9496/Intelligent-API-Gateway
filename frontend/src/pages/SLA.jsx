import React from 'react';

const SLA = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] py-24 px-6 text-slate-900 relative">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/10 to-transparent z-0" />
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-black mb-6 text-slate-900">
            Service Level Agreement
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto">
            We guarantee industry-leading uptime and performance. Your mission-critical APIs are safe with us.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center shadow-card hover:-translate-y-2 transition-transform duration-300">
            <h3 className="text-6xl font-black text-cyan-600 mb-4">99.99%</h3>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Guaranteed Uptime</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center shadow-card hover:-translate-y-2 transition-transform duration-300">
            <h3 className="text-6xl font-black text-indigo-600 mb-4">&lt;50ms</h3>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">P99 Latency</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center shadow-card hover:-translate-y-2 transition-transform duration-300">
            <h3 className="text-6xl font-black text-purple-600 mb-4">24/7</h3>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Active Monitoring</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-card">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Service Credits</h2>
          <p className="text-slate-600 leading-relaxed mb-6">
            If we fall short of our 99.99% uptime guarantee in a given billing cycle, we will automatically credit your account based on the following schedule:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-800">
                  <th className="py-4 font-bold">Monthly Uptime Percentage</th>
                  <th className="py-4 font-bold">Service Credit</th>
                </tr>
              </thead>
              <tbody className="text-slate-600">
                <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 pl-2">&lt; 99.99% but ≥ 99.0%</td>
                  <td className="py-4 font-bold text-cyan-600">10% of monthly bill</td>
                </tr>
                <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 pl-2">&lt; 99.0% but ≥ 95.0%</td>
                  <td className="py-4 font-bold text-indigo-600">25% of monthly bill</td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 pl-2">&lt; 95.0%</td>
                  <td className="py-4 font-bold text-purple-600">50% of monthly bill</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SLA;
