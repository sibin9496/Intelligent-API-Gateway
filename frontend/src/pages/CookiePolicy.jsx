import React from 'react';

const CookiePolicy = () => {
  const cookies = [
    {
      title: 'Essential Cookies',
      icon: '🛡️',
      color: 'bg-blue-50 border-blue-100',
      description: 'These cookies are necessary for the API gateway dashboard to function. They handle user authentication, session management, and load balancing routing. They cannot be disabled.',
    },
    {
      title: 'Analytics Cookies',
      icon: '📊',
      color: 'bg-emerald-50 border-emerald-100',
      description: 'Used to understand how developers interact with our documentation and dashboard. This helps us improve the user experience and optimize our API documentation structure.',
    },
    {
      title: 'Marketing Cookies',
      icon: '🎯',
      color: 'bg-purple-50 border-purple-100',
      description: 'These cookies track your online activity to help advertisers deliver more relevant advertising or to limit how many times you see an ad. We strictly limit the use of these.',
    }
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] py-24 px-6">
      <div className="max-w-5xl mx-auto text-center">
        <h1 className="text-5xl font-black text-slate-800 mb-6">Cookie Policy</h1>
        <p className="text-slate-500 max-w-2xl mx-auto mb-16 text-lg">
          We use cookies to ensure that we give you the best experience on our website. This policy explains what cookies are and how we use them.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cookies.map((cookie, idx) => (
            <div
              key={idx}
              className={`p-8 rounded-3xl text-left border hover:shadow-xl hover:-translate-y-2 transition-all duration-300 ${cookie.color}`}
            >
              <div className="text-5xl mb-6">{cookie.icon}</div>
              <h3 className="text-xl font-bold text-slate-800 mb-4">{cookie.title}</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                {cookie.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 inline-block text-left max-w-3xl">
          <h4 className="font-bold text-slate-800 mb-2">Managing your cookie preferences</h4>
          <p className="text-slate-500 text-sm">
            You can manage your cookie preferences at any time by visiting your account settings. Note that disabling essential cookies will prevent you from logging into the API management dashboard.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CookiePolicy;
