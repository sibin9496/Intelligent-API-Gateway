import React, { useState } from 'react';

const TermsOfService = () => {
  const [activeTab, setActiveTab] = useState('acceptance');

  const content = {
    acceptance: {
      title: 'Acceptance of Terms',
      body: 'By accessing or using the Intelligent API Gateway, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service. We reserve the right to modify these terms at any time without prior notice.'
    },
    usage: {
      title: 'Acceptable Use',
      body: 'You agree not to use the API Gateway for any unlawful purpose or in any way that interrupts, damages, or impairs the service. Rate limits must be respected, and deliberate attempts to circumvent quota enforcement will result in immediate account termination.'
    },
    liability: {
      title: 'Limitation of Liability',
      body: 'In no event shall Intelligent API Gateway, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.'
    }
  };

  return (
    <div className="min-h-screen bg-white py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 border-l-8 border-primary pl-6">Terms of Service</h1>
          <p className="text-lg text-slate-500 max-w-2xl pl-8">Read our terms of service carefully before integrating our gateway into your production environment.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-12">
          {/* Sidebar Navigation */}
          <div className="w-full md:w-1/3 flex flex-col gap-3">
            {Object.keys(content).map((key) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`text-left px-6 py-4 rounded-2xl font-bold transition-all duration-300 ${
                  activeTab === key
                    ? 'bg-primary text-white shadow-button scale-105'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-primary'
                }`}
              >
                {content[key].title}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="w-full md:w-2/3">
            <div className="bg-slate-50 rounded-3xl p-10 md:p-16 h-full transition-all duration-500 border border-slate-100">
              <h2 className="text-3xl font-extrabold text-slate-900 mb-8">{content[activeTab].title}</h2>
              <p className="text-lg text-slate-600 leading-loose">
                {content[activeTab].body}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
