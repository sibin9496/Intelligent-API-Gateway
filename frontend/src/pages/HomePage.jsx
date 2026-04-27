import React from 'react';
import { useNavigate } from 'react-router-dom';

const FEATURES = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'Lightning Fast',
    desc: 'Powered by a global edge network, delivering responses in under 50ms consistently.',
    color: 'bg-indigo-50 text-indigo-600'
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: 'Bank-Level Security',
    desc: 'Advanced encryption, OAuth2, and automated threat detection for every endpoint.',
    color: 'bg-sky-50 text-sky-600'
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'Deep Analytics',
    desc: 'Gain real-time insights with high-fidelity traffic monitoring and custom reporting.',
    color: 'bg-emerald-50 text-emerald-600'
  }
];

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-white font-jakarta">
      {/* ── Hero Section ── */}
      <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/hero_bg.png" 
            alt="Workspace" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-white/80 md:bg-white/40 backdrop-blur-sm lg:backdrop-blur-none bg-gradient-to-r from-white via-white/90 to-transparent"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black tracking-widest uppercase mb-8 shadow-sm border border-indigo-100">
              <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
              Platform V2.0 Now Live
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-[0.95] tracking-tighter mb-8 animate-reveal">
              Orchestrate <br /> <span className="text-indigo-600">APIs with Precision.</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-600 font-medium mb-12 max-w-xl leading-relaxed animate-reveal delay-100">
              The premium gateway for engineering teams who demand performance, security, and world-class observability.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-reveal delay-200">
              <button 
                onClick={() => navigate('/register')}
                className="btn-premium-primary text-lg px-10 py-5 shadow-2xl"
              >
                Get Started Free
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
              <button 
                onClick={() => navigate('/about')}
                className="btn-premium-outline text-lg px-10 py-5"
              >
                Learn More
              </button>
            </div>

            <div className="mt-16 flex items-center gap-8 animate-reveal delay-300">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white shadow-md">
                    <img src={`https://i.pravatar.cc/150?u=tech${i}`} alt="Avatar" className="w-full h-full rounded-full" />
                  </div>
                ))}
              </div>
              <div>
                <p className="text-slate-900 font-black">Trusted by 5,000+ teams</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(i => (
                    <svg key={i} className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="py-32 bg-slate-50/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20 animate-reveal">
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">Engineered for Excellence.</h2>
            <p className="text-slate-500 font-bold text-lg">Powerful features to handle any workload at any scale.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => (
              <div 
                key={f.title} 
                className={`premium-card animate-reveal`}
                style={{ animationDelay: `${(i + 1) * 100}ms` }}
              >
                <div className={`w-16 h-16 ${f.color} rounded-[1.5rem] flex items-center justify-center mb-10 shadow-sm`}>
                  {f.icon}
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-4">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* ── Bottom CTA ── */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="bg-indigo-600 rounded-[3rem] p-16 relative overflow-hidden shadow-2xl shadow-indigo-200">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/3 -translate-y-1/3 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full -translate-x-1/2 translate-y-1/2 blur-2xl"></div>
            
            <div className="relative z-10 text-center max-w-2xl mx-auto">
              <h2 className="text-5xl font-black text-white mb-8 tracking-tight">Ready to ship better APIs?</h2>
              <p className="text-indigo-100 text-xl font-medium mb-12">Join thousands of teams building the next generation of digital infrastructure.</p>
              <button 
                onClick={() => navigate('/register')}
                className="bg-white text-indigo-600 px-12 py-5 rounded-2xl font-black text-lg hover:bg-slate-50 transition-all active:scale-95 shadow-xl"
              >
                Get Started Now
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
