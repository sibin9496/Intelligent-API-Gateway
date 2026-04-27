import React from 'react';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-light-50 py-24 px-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/10 to-transparent z-0" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black text-text-primary mb-4 tracking-tight">Privacy Policy</h1>
          <p className="text-lg text-text-muted">We respect your privacy and are committed to protecting your personal data.</p>
        </div>

        <div className="bg-white rounded-[2rem] shadow-card p-10 md:p-14 border border-light-100 space-y-12">
          <section>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-primary text-xl font-bold">01</div>
              <h2 className="text-2xl font-extrabold text-text-primary">Data Collection</h2>
            </div>
            <p className="text-text-secondary leading-relaxed pl-16">
              We collect information that you explicitly provide to us when setting up an account, authenticating, or communicating with our support team. This includes your email address, billing information, and usage metrics for the API gateway.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 text-xl font-bold">02</div>
              <h2 className="text-2xl font-extrabold text-text-primary">Data Usage</h2>
            </div>
            <p className="text-text-secondary leading-relaxed pl-16">
              The information we collect is exclusively used to provide, maintain, and improve our services. We leverage usage data to optimize routing latency, detect anomalies, and prevent malicious traffic from hitting your backend servers.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 text-xl font-bold">03</div>
              <h2 className="text-2xl font-extrabold text-text-primary">Security Measures</h2>
            </div>
            <p className="text-text-secondary leading-relaxed pl-16">
              All data transmitted through our API gateway is encrypted in transit using TLS 1.3. Persistent data is encrypted at rest using AES-256. We undergo regular third-party security audits to ensure your data remains completely isolated and secure.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
